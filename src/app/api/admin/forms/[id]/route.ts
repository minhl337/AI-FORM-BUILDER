import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const form = await prisma.form.findUnique({
      where: { id },
      include: {
        sections: {
          include: {
            fields: {
              orderBy: {
                order: "asc",
              },
            },
          },
          orderBy: {
            order: "asc",
          },
        },
      },
    })

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    return NextResponse.json({ form })
  } catch (error) {
    console.error("Error fetching form:", error)
    return NextResponse.json({ error: "Failed to fetch form" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { title, description, sections } = await request.json()

    if (!title || !sections || sections.length === 0) {
      return NextResponse.json(
        { error: "Title and at least one section are required" },
        { status: 400 }
      )
    }

    // Update form with sections and fields in a transaction
    await prisma.$transaction(async (tx) => {
      // Get current form structure
      const currentForm = await tx.form.findUnique({
        where: { id },
        include: {
          sections: {
            include: {
              fields: {
                orderBy: {
                  order: "asc",
                },
              },
            },
            orderBy: {
              order: "asc",
            },
          },
        },
      })

      if (!currentForm) {
        throw new Error("Form not found")
      }

      // Update the form and increment version
      await tx.form.update({
        where: { id },
        data: {
          title,
          description: description || null,
          version: {
            increment: 1,
          },
        },
      })

      // Update existing sections and fields, or create new ones
      for (
        let sectionIndex = 0;
        sectionIndex < sections.length;
        sectionIndex++
      ) {
        const section = sections[sectionIndex]

        // Check if we have an existing section at this index
        if (currentForm.sections[sectionIndex]) {
          // Update existing section
          const existingSection = currentForm.sections[sectionIndex]
          await tx.section.update({
            where: { id: existingSection.id },
            data: {
              title: section.title,
              order: sectionIndex,
            },
          })

          // Update existing fields
          for (
            let fieldIndex = 0;
            fieldIndex < section.fields.length;
            fieldIndex++
          ) {
            const field = section.fields[fieldIndex]
            if (existingSection.fields[fieldIndex]) {
              // Update existing field
              await tx.field.update({
                where: { id: existingSection.fields[fieldIndex].id },
                data: {
                  label: field.label,
                  type: field.type,
                  required: field.required || false,
                  placeholder: field.placeholder || null,
                  order: fieldIndex,
                },
              })
            } else {
              // Create new field
              await tx.field.create({
                data: {
                  label: field.label,
                  type: field.type,
                  required: field.required || false,
                  placeholder: field.placeholder || null,
                  order: fieldIndex,
                  sectionId: existingSection.id,
                },
              })
            }
          }

          // Remove extra fields if the new form has fewer fields
          if (section.fields.length < existingSection.fields.length) {
            const fieldsToDelete = existingSection.fields.slice(
              section.fields.length
            )
            for (const fieldToDelete of fieldsToDelete) {
              await tx.field.delete({
                where: { id: fieldToDelete.id },
              })
            }
          }
        } else {
          // Create new section
          const newSection = await tx.section.create({
            data: {
              title: section.title,
              order: sectionIndex,
              formId: id,
            },
          })

          // Create fields for new section
          for (
            let fieldIndex = 0;
            fieldIndex < section.fields.length;
            fieldIndex++
          ) {
            const field = section.fields[fieldIndex]
            await tx.field.create({
              data: {
                label: field.label,
                type: field.type,
                required: field.required || false,
                placeholder: field.placeholder || null,
                order: fieldIndex,
                sectionId: newSection.id,
              },
            })
          }
        }
      }

      // Remove extra sections if the new form has fewer sections
      if (sections.length < currentForm.sections.length) {
        const sectionsToDelete = currentForm.sections.slice(sections.length)
        for (const sectionToDelete of sectionsToDelete) {
          await tx.section.delete({
            where: { id: sectionToDelete.id },
          })
        }
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating form:", error)
    return NextResponse.json(
      { error: "Failed to update form" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Delete the form (cascade will handle sections, fields, submissions, and responses)
    await prisma.form.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting form:", error)
    return NextResponse.json(
      { error: "Failed to delete form" },
      { status: 500 }
    )
  }
}

"use client";

// Opening sections based on the shadcn/ui Accordion (MIT licence).
import { Plus } from "lucide-react";
import { Accordion as Primitive } from "radix-ui";

export type AccordionSection = {
  title: string;
  content: React.ReactNode;
};

export default function Accordion({
  sections,
}: {
  sections: AccordionSection[];
}) {
  return (
    <Primitive.Root
      type="multiple"
      defaultValue={sections[0] ? [sections[0].title] : []}
      className="accordion"
    >
      {sections.map(({ title, content }) => (
        <Primitive.Item key={title} value={title} className="accordion-item">
          <Primitive.Header>
            <Primitive.Trigger className="accordion-trigger">
              {title}
              <Plus size={18} strokeWidth={1.5} aria-hidden="true" />
            </Primitive.Trigger>
          </Primitive.Header>
          <Primitive.Content className="accordion-content">
            <div>{content}</div>
          </Primitive.Content>
        </Primitive.Item>
      ))}
    </Primitive.Root>
  );
}

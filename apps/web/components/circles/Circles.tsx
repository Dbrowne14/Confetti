"use client";

import { AddCircleButton } from "./AddCircleButton";
import { useCallback, useState } from "react";
import { UncategorisedGroup } from "./UncategorisedGroup";
import { EditCircle } from "./EditCircle";
import { getSpecificCircle } from "@confetti/core/circles";
import { NewCircle } from "./NewCircle";
import { CircleCard } from "./CircleCard";
import { AddPeoplePanel } from "./AddPeoplePanel";
import { AllColoursUsed, ColourClashes } from "./ColourNotices";
import { countFreeColours } from "@confetti/core/palette";
import { Person } from "@confetti/core/types";
import { Circle } from "@confetti/core/types";
import { Drawer } from "@/components/ui/Drawer";
import { Toast } from "@/components/ui/Toast";

// What the drawer shows: a circle, a new circle (step 1), or the "Add to
// {circle}" list (also step 2 of a new circle).
type Panel =
  | { kind: "circle"; circleId: number }
  | { kind: "new" }
  | { kind: "pick"; circleId: number; isNewCircle: boolean }
  | null;

export const Circles = ({ people, circles }: { people: Person[]; circles: Circle[] }) => {
  const [panel, setPanel] = useState<Panel>(null);
  const [toast, setToast] = useState<{ message: string; key: number } | null>(null);
  const closePanel = () => setPanel(null);
  const showToast = useCallback((message: string) => {
    setToast({ message, key: Date.now() });
  }, []);
  const hideToast = useCallback(() => setToast(null), []);

  // A new circle appears in `circles` once the save has revalidated the page.
  const freeColours = countFreeColours(circles);

  const panelCircle =
    panel && panel.kind !== "new" ? getSpecificCircle(panel.circleId, circles) : undefined;

  return (
    <div className="flex w-full flex-col gap-6 sm:gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-4xl leading-tight font-medium tracking-tight text-confetti-ink sm:text-[2.75rem]">
          Circles
        </h1>
        <p className="text-[15px] text-confetti-muted">
          Each circle owns a colour. That colour is how the calendar reads.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {circles.map((circle) => {
            return (
              <CircleCard
                key={circle.id}
                circle={circle}
                people={people}
                onOpen={() => setPanel({ kind: "circle", circleId: circle.id })}
              />
            );
          })}
          {freeColours > 0 ? (
            <AddCircleButton openNewCircle={() => setPanel({ kind: "new" })} />
          ) : (
            <AllColoursUsed />
          )}
        </div>
        <ColourClashes
          circles={circles}
          freeColours={freeColours}
          onChoose={(circleId) => setPanel({ kind: "circle", circleId })}
        />
        <UncategorisedGroup people={people} />
      </div>
      {panel?.kind === "new" && (
        <NewCircle
          circles={circles}
          closeCircle={closePanel}
          onCreated={(circleId) => setPanel({ kind: "pick", circleId, isNewCircle: true })}
        />
      )}
      {panel?.kind === "circle" && panelCircle && (
        <EditCircle
          people={people}
          circle={panelCircle}
          circles={circles}
          closeCircle={closePanel}
          onPickPeople={() =>
            setPanel({ kind: "pick", circleId: panelCircle.id, isNewCircle: false })
          }
          showToast={showToast}
        />
      )}
      {panel?.kind === "pick" && panelCircle && (
        <Drawer
          // Escape and the backdrop go back to the circle, as Cancel does.
          closeDrawer={() => setPanel({ kind: "circle", circleId: panelCircle.id })}
          ariaLabel={`Add to ${panelCircle.name}`}
        >
          <AddPeoplePanel
            circle={panelCircle}
            people={people}
            circles={circles}
            isNewCircle={panel.isNewCircle}
            onDone={() => setPanel({ kind: "circle", circleId: panelCircle.id })}
            onAdded={showToast}
          />
        </Drawer>
      )}
      {toast && <Toast key={toast.key} message={toast.message} onDone={hideToast} />}
    </div>
  );
};

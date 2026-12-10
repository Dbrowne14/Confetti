
import { Circle } from "@confetti/core/types";
import { Person } from "@confetti/core/types";
import { Drawer, DrawerHeader } from "@/components/ui/Drawer";
import { EditCircleForm } from "./EditCircleForm";

type EditCircleProps = {
  circle: Circle;
  people: Person[];
  closeCircle: () => void;
};

export const EditCircle = ({ circle, people, closeCircle }: EditCircleProps) => {
  return (
    <Drawer closeDrawer={closeCircle} ariaLabel={`Edit ${circle.name}`}>
      <DrawerHeader onClose={closeCircle} closeLabel="Close circle" />
      <EditCircleForm people={people} circle={circle} closeCircle={closeCircle}/>
    </Drawer>
  );
};

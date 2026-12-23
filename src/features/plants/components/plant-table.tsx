import { KeyFigure } from "@/components/key-figure";
import { PlantActions } from "@/features/plants/components/plant-actions";
import { formatDate, plantTypes } from "@/features/plants/rules/plant";
import { formatArea } from "@/lib/area";
import type { Plant } from "@/types/api";

const columns = [
  "Name",
  "Species",
  "Type",
  "Planted",
  "Area needed",
  "Target humidity",
];

type PlantTableProps = {
  plants: Plant[];
  onEdit: (plantId: number) => void;
  onDelete: (plantId: number) => void;
};

export function PlantTable({ plants, onEdit, onDelete }: PlantTableProps) {
  return (
    <table className="w-full text-left">
      <caption className="sr-only">Plants in this garden</caption>
      <thead className="text-stone-600">
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col" className="px-4 py-3 font-medium">
              {column}
            </th>
          ))}
          <th scope="col">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {plants.map((plant) => (
          <tr key={plant.plantId} className="border-t border-stone-300">
            <th scope="row" className="px-4 py-3 font-semibold wrap-anywhere">
              {plant.plantName}
            </th>
            <td className="px-4 py-3 wrap-anywhere">{plant.species}</td>
            <td className="px-4 py-3">{plantTypes[plant.plantType]}</td>
            <td className="px-4 py-3 whitespace-nowrap">
              {formatDate(plant.plantationDate)}
            </td>
            <td className="px-4 py-3">
              {formatArea(plant.surfaceAreaRequired)}
            </td>
            <td className="px-4 py-3">
              <KeyFigure
                kind="humidity"
                value={`${plant.idealHumidityLevel}%`}
              />
            </td>
            <td className="px-4 py-3">
              <PlantActions plant={plant} onEdit={onEdit} onDelete={onDelete} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

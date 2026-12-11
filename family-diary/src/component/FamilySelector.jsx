
import React from "react";
import { useFamily } from "../context/FamilyContext";

const FamilySelector = () => {
  const {
    families,
    selectedFamilyId,
    setSelectedFamilyId,
  } = useFamily();

  if (families.length <= 1) return null;

  return (
    <div>
      <label
        htmlFor="family-selector"
        className="mb-1 block text-sm font-medium"
      >
        Active Family
      </label>

      <select
        id="family-selector"
        value={selectedFamilyId}
        onChange={(e) => setSelectedFamilyId(e.target.value)}
        className="rounded-lg border border-gray-300 px-3 py-2"
      >
        <option value="">Select a family</option>

        {families.map((family) => (
          <option key={family._id} value={family._id}>
            {family.familyName}
          </option>
        ))}
      </select>
    </div>
  );
};

export default FamilySelector;

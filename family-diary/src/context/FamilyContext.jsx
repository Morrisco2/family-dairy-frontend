import React, { createContext, useContext } from "react";

const FamilyContext = createContext({
    families: [],
    activeFamily: null,
    selectedFamilyId: "",
    setSelectedFamilyId: () => {},
    selectedFamily: null,
    refreshFamilies: async () => {}
});

export const useFamily = () => {
    const context = useContext(FamilyContext);

    if (!context) {
        throw new Error(
            "useFamily must be used inside a FamilyContext provider."
        );
    }

    return context;
};

export default FamilyContext;










// import React, { createContext, useContext } from "react";

// const FamilyContext = createContext(null);

// export const useFamily = () => {
//   const context = useContext(FamilyContext);

//   if (!context) {
//     throw new Error(
//       "useFamily must be used inside a FamilyContext provider."
//     );
//   }

//   return context;
// };

// export default FamilyContext;

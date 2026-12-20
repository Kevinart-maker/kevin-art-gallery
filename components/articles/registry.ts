import type { ComponentType } from "react";
import WhyNothingFeelsFun from "./why-nothing-feels-fun/Article";
import WhyEverythingFeelsOversaturated from "./why-everything-feels-oversaturated/Article";

/** Maps an article slug to its body component. */
export const articleBodies: Record<string, ComponentType> = {
  "why-everything-feels-oversaturated": WhyEverythingFeelsOversaturated,
  "why-nothing-feels-fun-anymore": WhyNothingFeelsFun,
};

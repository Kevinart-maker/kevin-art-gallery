import type { ComponentType } from "react";
import WhyNothingFeelsFun from "./why-nothing-feels-fun/Article";

/** Maps an article slug to its body component. */
export const articleBodies: Record<string, ComponentType> = {
  "why-nothing-feels-fun-anymore": WhyNothingFeelsFun,
};

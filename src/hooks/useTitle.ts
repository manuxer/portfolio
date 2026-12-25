import { useEffect } from "react";
import { tabTitle } from "@/data/pages";

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = tabTitle(title);
  }, [title]);
}

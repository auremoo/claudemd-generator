import type { RenderedSection } from "../templates/types.js";
import type { GenerationConfig } from "../config/types.js";

export interface Exporter {
  formatId: string;
  formatName: string;
  fileName: string;
  transform(sections: RenderedSection[], config: GenerationConfig): string;
}

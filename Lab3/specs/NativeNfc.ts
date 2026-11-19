import type { TurboModule, CodegenTypes } from 'react-native';
import { TurboModuleRegistry } from 'react-native';
export type TagEvent = { id: string; techs: string; text: string };

export interface Spec extends TurboModule {
  isSupported(): boolean;
  isEnabled(): boolean;
  startScan(): void;
  stopScan(): void;
  readonly onTag: CodegenTypes.EventEmitter<TagEvent>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeNfc');

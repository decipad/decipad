import { PlatePlugin } from '@udecode/plate';
import * as allPlugins from './';

export * from './AutoFormatCodeBlock/createAutoFormatCodeBlockPlugin';
export * from './AutoPairs/createAutoPairsPlugin';
export * from './CodeVariableHighlighting/createCodeVariableHighlightingPlugin';
export * from './DocSync/useDocSync';
export * from './ExternalData/useExternalDataPlugin';
export * from './FetchData/useFetchDataPlugin';
export * from './Language/useLanguagePlugin';
export * from './Link/createLinkPlugin';
export * from './Marks/createMarksPlugins';
export * from './NormalizeCodeBlock/createNormalizeCodeBlockPlugin';
export * from './NormalizeEditor/createNormalizeEditorPlugin';
export * from './NormalizeElementId/createNormalizeElementIdPlugin';
export * from './NormalizeLinkPlugin/createNormalizeLinkPlugin';
export * from './NormalizeListPlugin/createNormalizeListPlugin';
export * from './NormalizeRichTextBlock/createNormalizeRichTextBlockPlugin';
export * from './NormalizeText/createNormalizeTextPlugin';
export * from './NormalizeVoidPlugin/createNormalizeVoidPlugin';
export * from './NotebookTitle/useNotebookTitlePlugin';
export * from './SentryBreadcrumbsPlugin/createSentryBreadcrumbsPlugin';
export * from './SoftBreakPlugin/createSoftBreakPlugin';
export * from './UploadData/useUploadDataPlugin';

export const all = () => Object.values(allPlugins) as Array<PlatePlugin>;

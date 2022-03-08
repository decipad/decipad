import { marks } from '@decipad/editor-types';
import { AutoformatRule } from '@udecode/plate';
import { doesSelectionAllowTextStyling } from './doesSelectionAllowTextStyling';

export const autoformatMarks: AutoformatRule[] = [
  {
    mode: 'mark',
    type: [marks.MARK_BOLD, marks.MARK_ITALIC],
    match: '***',
    query: doesSelectionAllowTextStyling,
  },
  {
    mode: 'mark',
    type: [marks.MARK_UNDERLINE, marks.MARK_ITALIC],
    match: '__*',
    query: doesSelectionAllowTextStyling,
  },
  {
    mode: 'mark',
    type: [marks.MARK_UNDERLINE, marks.MARK_BOLD],
    match: '__**',
    query: doesSelectionAllowTextStyling,
  },
  {
    mode: 'mark',
    type: [marks.MARK_UNDERLINE, marks.MARK_BOLD, marks.MARK_ITALIC],
    match: '___***',
    query: doesSelectionAllowTextStyling,
  },
  {
    mode: 'mark',
    type: marks.MARK_BOLD,
    match: '**',
    query: doesSelectionAllowTextStyling,
  },
  {
    mode: 'mark',
    type: marks.MARK_UNDERLINE,
    match: '__',
    query: doesSelectionAllowTextStyling,
  },
  {
    mode: 'mark',
    type: marks.MARK_ITALIC,
    match: '*',
    query: doesSelectionAllowTextStyling,
  },
  {
    mode: 'mark',
    type: marks.MARK_ITALIC,
    match: '_',
    query: doesSelectionAllowTextStyling,
  },
  {
    mode: 'mark',
    type: marks.MARK_STRIKETHROUGH,
    match: '~~',
    query: doesSelectionAllowTextStyling,
  },
  {
    mode: 'mark',
    type: marks.MARK_CODE,
    match: '`',
    query: doesSelectionAllowTextStyling,
  },
];

/* tslint:disable */
/* eslint-disable */
// @generated
// This file was automatically generated and should not be edited.

// ====================================================
// GraphQL mutation operation: DuplicatePad
// ====================================================

export interface DuplicatePad_duplicatePad {
  __typename: 'Pad';
  id: string;
  name: string;
}

export interface DuplicatePad {
  duplicatePad: DuplicatePad_duplicatePad;
}

export interface DuplicatePadVariables {
  id: string;
  targetWorkspace: string;
  document?: string | null;
}

import styled from '@emotion/styled';
import { CSSProperties } from 'react';

export type StackProps = {
  gap?: number;
  p?: number | string;
  pl?: number | string;
  pr?: number | string;
  pt?: number | string;
  pb?: number | string;
  m?: number | string;
  ml?: number | string;
  mr?: number | string;
  mt?: number | string;
  mb?: number | string;
  flexGrow?: number;
  w?: number | string;
  h?: number | string;
  width?: number | string;
  height?: number | string;
  align?: CSSProperties['alignItems'];
  justify?: CSSProperties['justifyContent'];
  overflow?: CSSProperties['overflow'];
};

export const Stack = styled.div<StackProps>((props) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: props.gap,
  padding: props.p,
  paddingLeft: props.pl,
  paddingRight: props.pr,
  paddingTop: props.pt,
  paddingBottom: props.pb,
  margin: props.m,
  marginLeft: props.ml,
  marginRight: props.mr,
  marginTop: props.mt,
  marginBottom: props.mb,
  flexGrow: props.flexGrow,
  width: props.width || props.w,
  height: props.height || props.h,
  alignItems: props.align,
  justifyContent: props.justify,
  overflow: props.overflow,
}));

export const HStack = styled.div<StackProps>((props) => ({
  display: 'flex',
  flexDirection: 'row',
  gap: props.gap,
  padding: props.p,
  paddingLeft: props.pl,
  paddingRight: props.pr,
  paddingTop: props.pt,
  paddingBottom: props.pb,
  margin: props.m,
  marginLeft: props.ml,
  marginRight: props.mr,
  marginTop: props.mt,
  marginBottom: props.mb,
  flexGrow: props.flexGrow,
  width: props.width || props.w,
  height: props.height || props.h,
  alignItems: props.align,
  justifyContent: props.justify,
  overflow: props.overflow,
}));

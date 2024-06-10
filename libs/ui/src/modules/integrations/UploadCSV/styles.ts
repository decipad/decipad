import styled from '@emotion/styled';

export const Wrapper = styled.div({
  display: 'flex',
  padding: 8,
});

export const UploadProgressWrapper = styled.div({
  width: 96,
  height: 8,
  margin: 12,
});

export const FileUpload = styled.input({
  display: 'none',
});

export const LinkWrapper = styled.form({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
});

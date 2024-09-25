import { aliasUrl } from './publishing';

describe('aliasUrl', () => {
  it('should convert a simple string to lowercase and remove special characters', () => {
    expect(aliasUrl('Hello World')).toBe('hello-world');
  });

  it('should handle strings with numbers', () => {
    expect(aliasUrl('Test123 Test456')).toBe('test123-test456');
  });

  it('should trim leading and trailing special characters', () => {
    expect(aliasUrl('-Hello-World-')).toBe('hello-world');
  });

  it('should replace consecutive special characters with a single hyphen', () => {
    expect(aliasUrl('Hello--World!!!')).toBe('hello-world');
  });

  it('should handle empty strings', () => {
    expect(aliasUrl('')).toBe('');
  });

  it('should handle strings with only special characters', () => {
    expect(aliasUrl('!@#$%^&*()')).toBe('');
  });

  it('should handle strings with non-ASCII Unicode characters', () => {
    expect(aliasUrl('こんにちは世界')).toBe(
      encodeURIComponent('こんにちは世界')
    );
  });

  it('should handle strings with spaces and special characters', () => {
    expect(aliasUrl('    Hello    World    !    ')).toBe('hello-world');
  });

  it('should convert multiple consecutive spaces into a single hyphen', () => {
    expect(aliasUrl('Hello     World')).toBe('hello-world');
  });

  it('should handle strings with special URL characters like "&", "?", "="', () => {
    expect(aliasUrl('Hello & World?')).toBe('hello-world');
  });

  it('should handle strings with mixed casing', () => {
    expect(aliasUrl('HeLLo WoRLd')).toBe('hello-world');
  });

  it('should handle strings with trailing hyphen', () => {
    expect(aliasUrl('Trailing Hyphen-')).toBe('trailing-hyphen');
  });

  it('should handle strings with leading hyphen', () => {
    expect(aliasUrl('-Leading Hyphen')).toBe('leading-hyphen');
  });
});

find \( -path "./node_modules" \) ! -prune -o -name "*.ts" -o -name "*.tsx" > toChange.txt

cat toChange.txt | xargs sed -i "s/cssVar('highlightColor')/cssVar('backgroundDefault')/g"
cat toChange.txt | xargs sed -i "s/cssVar('strongHighlightColor')/cssVar('backgroundHeavy')/g"

cat toChange.txt | xargs sed -i "s/cssVar('weakerTextColor')/cssVar('textDisabled')/g"
cat toChange.txt | xargs sed -i "s/cssVar('weakTextColor')/cssVar('textSubdued')/g"
cat toChange.txt | xargs sed -i "s/cssVar('normalTextColor')/cssVar('textDefault')/g"
cat toChange.txt | xargs sed -i "s/cssVar('strongTextColor')/cssVar('textHeavy')/g"

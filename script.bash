find \( -path "./node_modules" \) ! -prune -o -name "*.ts" -o -name "*.tsx" > toChange.txt

# Finished already
# cat toChange.txt | xargs sed -i "s/cssVar('highlightColor')/cssVar('backgroundDefault')/g"
# cat toChange.txt | xargs sed -i "s/cssVar('strongHighlightColor')/cssVar('backgroundHeavy')/g"
#
# cat toChange.txt | xargs sed -i "s/cssVar('weakerTextColor')/cssVar('textDisabled')/g"
# cat toChange.txt | xargs sed -i "s/cssVar('weakTextColor')/cssVar('textSubdued')/g"
# cat toChange.txt | xargs sed -i "s/cssVar('normalTextColor')/cssVar('textDefault')/g"
# cat toChange.txt | xargs sed -i "s/cssVar('strongTextColor')/cssVar('textHeavy')/g"
#
# cat toChange.txt | xargs sed -i "s/cssVar('errorColor')/cssVar('stateDangerBackground')/g"
#
# cat toChange.txt | xargs sed -i "s/cssVar('borderColor')/cssVar('borderSubdued')/g"
# cat toChange.txt | xargs sed -i "s/cssVar('borderTable')/cssVar('borderSubdued')/g"
# cat toChange.txt | xargs sed -i "s/cssVar('borderHighlightColor')/cssVar('borderDefault')/g"
#
# cat toChange.txt | xargs sed -i "s/cssVar('backgroundColor')/cssVar('backgroundMain')/g"
# cat toChange.txt | xargs sed -i "s/cssVar('tintedBackgroundColor')/cssVar('backgroundSubdued')/g"
# cat toChange.txt | xargs sed -i "s/cssVar('iconBackgroundColor')/cssVar('backgroundHeavy')/g"
#
# cat toChange.txt | xargs sed -i "s/cssVar('strongerHighlightColor')/cssVar('borderSubdued')/g"
# cat toChange.txt | xargs sed -i "s/cssVar('evenStrongerHighlightColor')/cssVar('borderDefault')/g"
#
# cat toChange.txt | xargs sed -i "s/cssVar('aiPanelBorderColor')/cssVar('borderDefault')/g"
#
# cat toChange.txt | xargs sed -i "s/cssVar('currentTextColor')/cssVar('textDefault')/g"

# cat icons.txt | xargs sed -i "s/cssVar('backgroundHeavy')/cssVar('iconBackground')/g"
# cat icons.txt | xargs sed -i "s/cssVar('textDefault')/cssVar('iconColorHeavy')/g"
# cat icons.txt | xargs sed -i "s/cssVar('textSubdued')/cssVar('iconColorDefault')/g"
# cat icons.txt | xargs sed -i "s/cssVar('backgroundMain')/cssVar('iconColorMain')/g"

# cat toChange.txt | xargs sed -i "s/...setCssVar(.*//g"
# cat toChange.txt | xargs sed -i "s/setCssVar(.*//g"

cat toChange.txt | xargs sed -i "s/cssVar('buttonHoverBackground')/cssVar('backgroundDefault')/g"
cat toChange.txt | xargs sed -i "s/cssVar('buttonHoverBackgroundHover')/cssVar('backgroundHeavy')/g"

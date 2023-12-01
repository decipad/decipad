for file in ./**/typedefs.ts
do
  mv "$file" "${file%.ts}.graphql"
done

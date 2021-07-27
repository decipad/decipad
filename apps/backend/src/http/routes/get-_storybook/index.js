var __defProp = Object.defineProperty;
var __markAsModule = (target) => __defProp(target, "__esModule", { value: true });
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __export = (target, all) => {
  __markAsModule(target);
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// libs/lambdas/src/http/routes/get-_storybook/index.ts
__export(exports, {
  handler: () => handler
});
var handler = /* @__PURE__ */ __name(async () => {
  return {
    statusCode: 301,
    headers: {
      location: "/.storybook/index.html"
    }
  };
}, "handler");
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handler
});
//# sourceMappingURL=index.js.map

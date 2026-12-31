module.exports.findVariable = findVariable;
module.exports.getDefinitionScope = getDefinitionScope;

/**
 * Find the variable of a given name.
 * @param {import("eslint").Scope.Scope} scope the scope to start finding
 * @param {string} name the variable name to find.
 * @returns {import("eslint").Scope.Variable | null}
 */
function findVariable(scope, name) {
  while (scope != null) {
    const variable = scope.set.get(name);
    if (variable != null) {
      return variable;
    }
    scope = scope.upper;
  }
  return null;
}

/**
 * Get the scope in which the initializer of a variable definition is evaluated.
 * Names in the initializer must be looked up from there, and not from the place where the variable is used,
 * because the same name can mean another variable at that place.
 * @param {import("eslint").Scope.Variable} variable the variable.
 * @param {import("eslint").Scope.Definition} def the definition of the variable.
 * @returns {import("eslint").Scope.Scope}
 */
function getDefinitionScope(variable, def) {
  const initReference = variable.references.find((ref) => ref.init && ref.identifier === def.name);
  return initReference ? initReference.from : variable.scope;
}

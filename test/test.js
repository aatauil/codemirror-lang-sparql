import {SparqlLanguage} from "../dist/index.js"
import {fileTests} from "@lezer/generator/dist/test"
import assert from "node:assert/strict"

import * as fs from "fs"
import * as path from "path"
import { fileURLToPath } from 'url';
let caseDir = path.dirname(fileURLToPath(import.meta.url))

describe("Built-in names containing digits", () => {
  for (const name of ["MD5", "SHA1", "SHA256", "SHA384", "SHA512"]) {
    it(name, () => {
      const query = `SELECT (${name.toLowerCase()}(?x) AS ?h) WHERE { ?s ?p ?x }`
      const tree = SparqlLanguage.parser.parse(query)
      assert.equal(tree.resolveInner(query.indexOf("(") + 2).name, name)
      assert.ok(!tree.toString().includes("⚠"))
    })
  }
})

/** 
 * Loop through all files in the current directory, 
 * filter for files with a .txt extension, 
 * and run tests defined in each file using the SparqlLanguage parser.
 */
for (let file of fs.readdirSync(caseDir)) {
  if (!/\.txt$/.test(file)) continue

  let name = /^[^\.]*/.exec(file)[0]
  describe(name, () => {
    for (let {name, run} of fileTests(fs.readFileSync(path.join(caseDir, file), "utf8"), file))
      it(name, () => run(SparqlLanguage.parser))
  })
}

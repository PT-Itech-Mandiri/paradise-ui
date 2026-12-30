import { ADDRESS, ITEM_URL, NAMESPACE } from "../address.ts";
/** The commands of the page "How to start". tools/install.sh runs the same ones, so what is written here has been tried. */
export const START = {
  create: `init --name my-app --template vite --base base --yes`,
  look: `add ${ADDRESS}/r/start-lobby.json --yes --overwrite`,
  namespace: `registry add ${NAMESPACE}=${ITEM_URL}`,
  theme: `add ${NAMESPACE}/steel --yes`,
  accent: `add ${NAMESPACE}/accent-teal ${NAMESPACE}/density-compact --yes`,
  parts: `add ${NAMESPACE}/button ${NAMESPACE}/dialog ${NAMESPACE}/data-table`,
  block: `add ${NAMESPACE}/dashboard`,
  list: `list ${NAMESPACE}`,
  diff: `add ${NAMESPACE}/button --diff`,
  update: `add ${NAMESPACE}/button --overwrite`,
} as const;
export const CONFIG = `{
  "registries": {
    "${NAMESPACE}": "${ITEM_URL}"
  }
}`;

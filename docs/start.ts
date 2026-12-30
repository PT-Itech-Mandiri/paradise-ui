import { ADDRESS, ITEM_URL, NAMESPACE } from "../address.ts";
/** The commands of the page "How to start". tools/install.sh runs the same ones, so what is written here has been tried. */
export const START = {
  create: `init ${ADDRESS}/r/start-lobby.json --template vite --name my-app --yes`,
  namespace: `registry add ${NAMESPACE}=${ITEM_URL}`,
  theme: `add ${NAMESPACE}/steel --yes`,
  accent: `add ${NAMESPACE}/accent-teal ${NAMESPACE}/density-compact --yes`,
  first: `add ${NAMESPACE}/button ${NAMESPACE}/dialog ${NAMESPACE}/data-table ${NAMESPACE}/toast --overwrite`,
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

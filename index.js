const axios = require("axios")
const fs = require("fs")
const Path = require("node:path");
const {sleep} = require("./utils");
const url = "https://api.wynncraft.com/v3/item/database"
const batch = 500
const cachePath = Path.join(process.cwd(), "generated")
const itemPath = Path.join(cachePath, "items.json")

async function run() {
    const firstRes = await axios.get(url)
    const dat = firstRes.data
    const {controller, results} = dat
    const pages = parseInt(controller.pages)
    let items = [...results]

    for (let i = 2; i < batch && i <= pages; i++) {
        items.push(...(await fetchPage(i)).data.results)

        if (i % 2 === 0) {
            console.log(`Sleeping with ${items.length} items at ${i} requests.`)
            await sleep(2400)
        }
    }

    fs.writeFileSync(itemPath, JSON.stringify(items))
}

function fetchPage(n) {
    return axios.get(`${url}?page=${n}`)
}

function sortItems() {
    const items = JSON.parse(fs.readFileSync(itemPath).toString())
    const types = {}

    for (const item of items) {
        const {type, subType} = item
        if (!types[type]) {
            types[type] = {}
        }
        if (!types[type][subType]) {
            types[type][subType] = []
        }
        types[type][subType].push(item)
    }

    for (const type of Object.keys(types)) {
        for (const subType of Object.keys(types[type])) {
            fs.mkdirSync(Path.join(cachePath, type), {recursive: true})
            fs.writeFileSync(Path.join(cachePath, type, `${subType}.json`), JSON.stringify([...types[type][subType]].sort((a, b) => a.displayName.localeCompare(b.displayName)), null, 4))
        }
    }
}

sortItems()

module.exports = {cachePath}
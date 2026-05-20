const {cachePath} = require("./index");
const Path = require("node:path");
const fs = require("node:fs");
const armorPath = Path.join(cachePath, "armour")
const accessoryPath = Path.join(cachePath, "accessory")


const targets = ["baseHealth", "rawHealth"]

// Begin search w/ helmets arbitrarily
const helmets = JSON.parse(fs.readFileSync(Path.join(armorPath, "helmet.json")).toString())
const chestplates = JSON.parse(fs.readFileSync(Path.join(armorPath, "chestplate.json")).toString())
const leggings = JSON.parse(fs.readFileSync(Path.join(armorPath, "leggings.json")).toString())
const boots = JSON.parse(fs.readFileSync(Path.join(armorPath, "boots.json")).toString())

const rings = JSON.parse(fs.readFileSync(Path.join(accessoryPath, "ring.json")).toString())
const necklaces = JSON.parse(fs.readFileSync(Path.join(accessoryPath, "necklace.json")).toString())
const bracelets = JSON.parse(fs.readFileSync(Path.join(accessoryPath, "bracelet.json")).toString())

let highestTarget = 0
let highestSet

const equipmentLists = [helmets, chestplates, leggings, boots, rings, rings, necklaces, bracelets]

const highest = highestOfRemaining(equipmentLists)
console.log(highest[0])
console.log(highest[1].map((equipment) => equipment.displayName))

function highestOfRemaining(lists) {
    let highest
    let sumHighest = 0
    let addtGear = []
    let addt = 0

    if (lists.length > 1) {
        let remaining = highestOfRemaining(lists.slice(1, lists.length))
        addtGear = remaining[1]
        addt = remaining[0]
    }

    for (const equipment of lists[0]) {
        let sum = 0
        if (equipment["base"] && equipment["base"]["baseHealth"]) {
            sum += equipment["base"]["baseHealth"]
        }
        if (equipment["identifications"] && equipment["identifications"]["rawHealth"]) {
            sum += equipment["identifications"]["rawHealth"]["max"]
        }

        if (sum > sumHighest) {
            sumHighest = sum
            highest = equipment
        }
    }

    return [addt + sumHighest, [highest, ...addtGear]]
}
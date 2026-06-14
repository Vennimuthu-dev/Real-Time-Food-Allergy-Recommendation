const router = require("express").Router();
const ctrl = require("../controllers/articleController");

router.get("/", ctrl.getAll);
router.post("/", ctrl.create);

module.exports = router;

const express = require('express');
const exportController = require('../controllers/export')
const router = express.Router();

router.post('/getList/:id', exportController.getList);
router.post('/getFilter/:id', exportController.getFilter);
router.post('/saveFilter/:id', exportController.saveFilter);


module.exports = router;
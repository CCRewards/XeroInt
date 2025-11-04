const express = require('express');
const exportController = require('../controllers/delete')
const router = express.Router();

router.post('/:id', exportController.deleteRows);


module.exports = router;
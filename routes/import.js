const express = require('express');
const importController = require('../controllers/import')
const router = express.Router();

router.post('/getMapping/:id', importController.getMapping);
router.post('/getSaveMap/:id', importController.getSaveMap);
router.post('/saveMap/:id', importController.SaveMap);
router.post('/savedMapData', importController.getSavedData);
router.post('/getRef', importController.getReference);
router.post('/import', importController.import);



module.exports = router;
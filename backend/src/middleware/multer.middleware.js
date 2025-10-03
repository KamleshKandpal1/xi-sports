import multer from "multer";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/uploads");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const orignalName = file.originalname;
    cb(null, `${orignalName}-${uniqueSuffix}`);
  },
});

const upload = multer({ storage });
export { upload };

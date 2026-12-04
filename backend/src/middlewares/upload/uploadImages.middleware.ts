import multer from "multer";

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 10,
    },

    fileFilter:(_req,file,cb)=>{
        if(ALLOWED_MIME_TYPES.includes(file.mimetype)){
            cb(null,true);
        }else{
            cb(new Error('Only JPG,PNG and WebP images are allowed. '));
        }
    },
});

export const uploadMultipleImages=upload.array('images',10);

import "dotenv/config";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { createLogger } from "./log.utils";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const log = createLogger({ service: "cloudinary-utils" });

const cloudinaryUtils = {
  // upload to cloudinary
  uploadToCloudinary(
    buffer: Buffer,
    folder: string = "uploads",
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          transformation: [
            {
              quality: "auto:good",
              fetch_format: "auto",
              width: 1280,
              crop: "limit",
            },
          ],
        },
        (error, result) => {
          if (error || !result) return reject(error);
          resolve(result);
        },
      );
      stream.end(buffer);
    });
  },
  // delete from cloudinary
  async deleteFromCloudinary(publicId: string): Promise<UploadApiResponse> {
    return await cloudinary.uploader.destroy(publicId);
  },
  // hapus file tanpa menggagalkan request, kalau gagal cukup dicatat di log
  // dipakai setelah db berhasil diupdate, atau untuk membersihkan file yang batal dipakai
  async tryDeleteFromCloudinary(publicId: string | null | undefined) {
    if (!publicId) return;
    try {
      const result = await cloudinaryUtils.deleteFromCloudinary(publicId);
      if (result?.result !== "ok")
        log.warn({ publicId, result }, "file is not deleted from cloudinary");
    } catch (err) {
      log.warn({ publicId, err }, "failed to delete file from cloudinary");
    }
  },
};

export { cloudinary };
export default cloudinaryUtils;

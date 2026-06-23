"use client"
import axios from "axios";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterSong() {
    const router = useRouter();

    // Khởi tạo State dữ liệu form
    const [formData, setFormData] = useState({
        title: "",
        artist: "",
        composer: "",
        duration: "", // Sẽ lưu dưới dạng chuỗi số định dạng "00:00"
        likeCount: 0,
        status: "Lưu trữ"
    });

    // State quản lý thông báo lỗi
    const [errors, setErrors] = useState({});

    // 🌟 HÀM XỬ LÝ NHẬP LIỆU THÔNG MINH
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Xử lý riêng cho ô Thời gian phát để ép kiểu 00:00
        if (name === "duration") {
            // 1. Chỉ giữ lại các chữ số từ 0-9 (Xóa sạch chữ cái, dấu cách, ký tự đặc biệt nếu cố gõ)
            let digitsOnly = value.replace(/\D/g, "");

            // 2. Không cho phép nhập quá 4 chữ số (mm:ss tối đa là 4 số)
            if (digitsOnly.length > 4) {
                digitsOnly = digitsOnly.slice(0, 4);
            }

            // 3. Tự động thêm dấu ":" vào sau chữ số thứ 2
            let formattedValue = digitsOnly;
            if (digitsOnly.length > 2) {
                formattedValue = digitsOnly.slice(0, 2) + ":" + digitsOnly.slice(2);
            }

            // Cập nhật giá trị đã được định dạng vào state
            setFormData((prev) => ({
                ...prev,
                [name]: formattedValue
            }));
        } else {
            // Các ô khác xử lý bình thường
            setFormData((prev) => ({
                ...prev,
                [name]: value
            }));
        }
    };

    // Hàm kiểm tra ràng buộc dữ liệu khi bấm nút Đăng ký
    const validateForm = () => {
        let newErrors = {};

        if (!formData.title.trim()) newErrors.title = "Tên bài hát không được để trống!";

        if (!formData.artist.trim()) {
            newErrors.artist = "Tên ca sĩ không được để trống!";
        } else if (formData.artist.length > 30) {
            newErrors.artist = "Tên ca sĩ không được vượt quá 30 ký tự!";
        }

        if (!formData.composer.trim()) {
            newErrors.composer = "Tên nhạc sĩ không được để trống!";
        } else if (formData.composer.length > 30) {
            newErrors.composer = "Tên nhạc sĩ không được vượt quá 30 ký tự!";
        }

        // Kiểm tra xem số giây có hợp lệ không (giây bắt buộc chạy từ 00 đến 59)
        const durationRegex = /^([0-9]{2}):([0-5][0-9])$/;
        if (!formData.duration.trim()) {
            newErrors.duration = "Thời gian phát không được để trống!";
        } else if (formData.duration.length < 5 || !durationRegex.test(formData.duration)) {
            // Ví dụ người dùng mới gõ "12:" rồi dừng hoặc gõ "03:65" (65 giây là sai)
            newErrors.duration = "Thời gian không hợp lệ! Số giây (2 số sau) phải từ 00 đến 59.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (validateForm()) {
            axios
                .post("http://localhost:3001/musiclist", formData)
                .then(() => {
                    alert("🎉 Đăng ký bài hát thành công!");
                    router.push("/");
                })
                .catch((err) => {
                    console.error("Lỗi đăng ký:", err);
                    alert("Có lỗi xảy ra khi gọi API!");
                });
        }
    };

    return (
        <div className="min-h-screen bg-[#09090b] text-neutral-100 py-12 px-4 md:px-8 relative overflow-hidden flex items-center justify-center">
            {/* Glowing background highlights */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />

            <div className="w-full max-w-xl relative z-10">
                <div className="glass-panel p-8 rounded-2xl shadow-2xl border border-neutral-800/80">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
                            ĐĂNG KÝ BÀI HÁT
                        </h2>
                        <p className="text-neutral-400 text-sm mt-2 font-light">
                            Thêm giai điệu mới vào thư viện cá nhân của bạn
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Tên bài hát */}
                        <div>
                            <label className="block text-sm font-semibold text-neutral-300 mb-2">
                                Tên bài hát <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                className={`w-full px-4 py-3 bg-neutral-900/60 border rounded-xl text-neutral-200 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all text-sm backdrop-blur-md ${
                                    errors.title ? "border-rose-500/60 focus:ring-rose-500/30" : "border-neutral-800"
                                }`}
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Nhập tên bài hát"
                            />
                            {errors.title && <p className="text-rose-400 text-xs mt-1.5 font-medium">{errors.title}</p>}
                        </div>

                        {/* Ca sĩ */}
                        <div>
                            <label className="block text-sm font-semibold text-neutral-300 mb-2">
                                Ca sĩ <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                className={`w-full px-4 py-3 bg-neutral-900/60 border rounded-xl text-neutral-200 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all text-sm backdrop-blur-md ${
                                    errors.artist ? "border-rose-500/60 focus:ring-rose-500/30" : "border-neutral-800"
                                }`}
                                name="artist"
                                value={formData.artist}
                                onChange={handleChange}
                                placeholder="Tối đa 30 ký tự"
                            />
                            {errors.artist && <p className="text-rose-400 text-xs mt-1.5 font-medium">{errors.artist}</p>}
                        </div>

                        {/* Nhạc sĩ */}
                        <div>
                            <label className="block text-sm font-semibold text-neutral-300 mb-2">
                                Nhạc sĩ <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                className={`w-full px-4 py-3 bg-neutral-900/60 border rounded-xl text-neutral-200 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all text-sm backdrop-blur-md ${
                                    errors.composer ? "border-rose-500/60 focus:ring-rose-500/30" : "border-neutral-800"
                                }`}
                                name="composer"
                                value={formData.composer}
                                onChange={handleChange}
                                placeholder="Tối đa 30 ký tự"
                            />
                            {errors.composer && <p className="text-rose-400 text-xs mt-1.5 font-medium">{errors.composer}</p>}
                        </div>

                        {/* Thời gian phát */}
                        <div>
                            <label className="block text-sm font-semibold text-neutral-300 mb-2">
                                Thời gian phát (phút:giây) <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                className={`w-full px-4 py-3 bg-neutral-900/60 border rounded-xl text-neutral-200 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all text-sm backdrop-blur-md ${
                                    errors.duration ? "border-rose-500/60 focus:ring-rose-500/30" : "border-neutral-800"
                                }`}
                                name="duration"
                                value={formData.duration}
                                onChange={handleChange}
                                placeholder="00:00"
                                maxLength={5}
                            />
                            {errors.duration && <p className="text-rose-400 text-xs mt-1.5 font-medium">{errors.duration}</p>}
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold py-3 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_4px_20px_rgba(16,185,129,0.25)] cursor-pointer text-center text-sm"
                            >
                                Đăng Ký
                            </button>
                            <button
                                type="button"
                                className="w-1/3 bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-300 font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer text-center text-sm"
                                onClick={() => router.push("/")}
                            >
                                Hủy
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
"use client"
import axios from "axios";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function View() {
    const [musicList, setMusicList] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [selectedMusic, setSelectedMusic] = useState(null);

    useEffect(() => {
        axios
            .get(`http://localhost:3001/musiclist`)
            .then((res) => {
                if (Array.isArray(res.data)) {
                    setMusicList(res.data);
                }
            })
            .catch((err) => console.error("Lỗi lấy dữ liệu:", err));
    }, []);

    const removeAccents = (str) => {
        return str
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .replace(/Đ/g, "d");
    };

    const filteredMusicList = musicList.filter((music) => {
        const titleNormalized = removeAccents(music.title || "").toLowerCase();
        const keywordNormalized = removeAccents(searchTerm).toLowerCase().trim();
        return titleNormalized.includes(keywordNormalized);
    });

    const [activeDetailSong, setActiveDetailSong] = useState(null);

    const handleOpenModal = (e, music) => {
        e.stopPropagation(); // Ngăn chặn sự kiện click dòng tr kích hoạt hiển thị chi tiết
        setSelectedMusic(music);
        setShowModal(true);
    };

    const handleConfirmStatusChange = () => {
        if (!selectedMusic) return;

        const newStatus = selectedMusic.status === "Lưu trữ" ? "Công khai" : "Lưu trữ";

        axios.patch(`http://localhost:3001/musiclist/${selectedMusic.id}`, {
            status: newStatus
        })
            .then(() => {
                setMusicList((prevList) =>
                    prevList.map((m) =>
                        m.id === selectedMusic.id ? { ...m, status: newStatus } : m
                    )
                );
                // Cập nhật lại thông tin bài hát đang xem chi tiết nếu chính là bài hát vừa đổi trạng thái
                if (activeDetailSong && activeDetailSong.id === selectedMusic.id) {
                    setActiveDetailSong((prev) => ({ ...prev, status: newStatus }));
                }
                setShowModal(false);
                setSelectedMusic(null);
            })
            .catch((err) => {
                console.error("Lỗi cập nhật trạng thái:", err);
                alert("Đã xảy ra lỗi khi cập nhật!");
            });
    };

    return (
        <div className="min-h-screen bg-[#09090b] text-neutral-100 py-10 px-4 md:px-8 relative overflow-hidden">
            {/* Glowing background highlights */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent flex items-center gap-3">
                            <span className="animate-pulse">🎵</span> Spotify Library
                        </h1>
                        <p className="text-neutral-400 mt-2 text-sm md:text-base font-light">
                            Hệ thống quản lý thư viện âm nhạc cá nhân của bạn
                        </p>
                    </div>

                    {/* Search & Actions */}
                    <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto items-stretch sm:items-center">
                        <div className="relative flex-grow md:w-80">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                                🔍
                            </div>
                            <input
                                type="text"
                                className="w-full pl-10 pr-4 py-2.5 bg-neutral-900/60 border border-neutral-800 rounded-full text-neutral-200 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all text-sm backdrop-blur-md"
                                placeholder="Tìm kiếm bài hát..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Link
                            href={"/spotify/create"}
                            className="bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold px-6 py-2.5 rounded-full transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.98] shadow-[0_4px_20px_rgba(16,185,129,0.3)] hover:shadow-[0_4px_25px_rgba(16,185,129,0.4)] text-center text-sm"
                        >
                            + Đăng ký bài hát
                        </Link>
                    </div>
                </div>

                {/* Main Table Content in Glassmorphic Wrapper */}
                <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl border border-neutral-800/80 mb-8">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-neutral-800 bg-neutral-900/40 text-neutral-400 text-xs font-semibold uppercase tracking-wider">
                                    <th className="py-4 px-6 text-center w-16">#</th>
                                    <th className="py-4 px-4">Bài hát</th>
                                    <th className="py-4 px-4">Nghệ sĩ</th>
                                    <th className="py-4 px-4">Nhạc sĩ</th>
                                    <th className="py-4 px-4 text-center w-28">Thời lượng</th>
                                    <th className="py-4 px-4 text-center w-28">Yêu thích</th>
                                    <th className="py-4 px-4 text-center w-36">Trạng thái</th>
                                    <th className="py-4 px-6 text-center w-44">Hành động</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-900/60">
                                {filteredMusicList.map((music, index) => (
                                    <tr 
                                        key={music.id} 
                                        onClick={() => setActiveDetailSong(music)}
                                        className={`cursor-pointer transition-colors duration-200 group ${
                                            activeDetailSong && activeDetailSong.id === music.id 
                                                ? "bg-emerald-500/10 hover:bg-emerald-500/15" 
                                                : "hover:bg-neutral-800/30"
                                        }`}
                                    >
                                        <td className="py-4 px-6 text-center text-neutral-500 font-mono text-sm">
                                            {index + 1}
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className={`font-semibold transition-colors duration-200 ${
                                                activeDetailSong && activeDetailSong.id === music.id 
                                                    ? "text-emerald-400" 
                                                    : "text-neutral-100 group-hover:text-emerald-400"
                                            }`}>
                                                {music.title}
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-neutral-300 text-sm">
                                            {music.artist}
                                        </td>
                                        <td className="py-4 px-4 text-neutral-400 text-sm">
                                            {music.composer}
                                        </td>
                                        <td className="py-4 px-4 text-center text-neutral-400 font-mono text-sm">
                                            ⏱️ {music.duration}
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 text-xs font-medium border border-rose-500/10">
                                                ❤️ {music.likeCount}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                            <span
                                                className={`inline-block px-3 py-1 rounded-full text-xs font-medium border tracking-wide transition-all ${
                                                    music.status === "Lưu trữ"
                                                        ? "bg-neutral-800/50 text-neutral-400 border-neutral-700/50"
                                                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.05)]"
                                                }`}
                                            >
                                                {music.status === "Lưu trữ" ? "📦 Lưu trữ" : "🟢 Công khai"}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            <button
                                                className={`text-xs font-semibold px-4 py-1.5 rounded-full border transition-all duration-300 cursor-pointer ${
                                                    music.status === "Lưu trữ"
                                                        ? "bg-transparent text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 hover:border-emerald-500"
                                                        : "bg-transparent text-neutral-400 border-neutral-700 hover:bg-neutral-800 hover:text-neutral-200"
                                                }`}
                                                onClick={(e) => handleOpenModal(e, music)}
                                            >
                                                {music.status === "Lưu trữ" ? "Bật Công khai" : "Chuyển Lưu trữ"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {filteredMusicList.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="text-center py-20">
                                            <div className="text-neutral-500 flex flex-col items-center gap-2">
                                                <span className="text-4xl">🔍</span>
                                                <h5 className="font-semibold text-neutral-300 text-lg">Không tìm thấy kết quả!</h5>
                                                <p className="text-sm text-neutral-500">Thử tìm kiếm với một từ khóa khác xem sao bồ nhé.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 🎵 Song Details Player Card */}
                {activeDetailSong && (
                    <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl border border-emerald-500/30 p-6 animate-in slide-in-from-bottom-4 fade-in duration-300">
                        <div className="flex flex-col md:flex-row items-center gap-6">
                            {/* Fake Album Art / Vinyl */}
                            <div className="relative w-32 h-32 md:w-40 md:h-40 flex-shrink-0">
                                <div className="absolute inset-0 bg-gradient-to-tr from-neutral-800 to-neutral-900 rounded-lg shadow-lg border border-neutral-700 overflow-hidden group">
                                    <div className="absolute inset-0 bg-emerald-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                    <div className="w-full h-full flex items-center justify-center text-5xl">
                                        🎧
                                    </div>
                                    {/* Spinning vinyl decoration */}
                                    <div className="absolute -right-6 top-1/2 -translate-y-1/2 w-24 h-24 bg-black rounded-full border border-neutral-800 shadow-[0_0_10px_rgba(0,0,0,0.5)] flex items-center justify-center animate-spin" style={{ animationDuration: '4s' }}>
                                        <div className="w-8 h-8 bg-emerald-500 rounded-full border-4 border-black" />
                                    </div>
                                </div>
                            </div>

                            {/* Details Info */}
                            <div className="flex-grow text-center md:text-left space-y-3">
                                <div>
                                    <div className="inline-block px-2 py-1 mb-2 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 rounded-md border border-emerald-500/30">
                                        Đang phát
                                    </div>
                                    <h2 className="text-3xl font-bold text-white mb-1">
                                        {activeDetailSong.title}
                                    </h2>
                                    <p className="text-lg text-emerald-400 font-medium">
                                        {activeDetailSong.artist}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-neutral-800/50">
                                    <div>
                                        <p className="text-xs text-neutral-500 mb-1">Nhạc sĩ</p>
                                        <p className="text-sm text-neutral-300 font-medium">{activeDetailSong.composer}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-neutral-500 mb-1">Thời lượng</p>
                                        <p className="text-sm text-neutral-300 font-medium">{activeDetailSong.duration}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-neutral-500 mb-1">Lượt thích</p>
                                        <p className="text-sm text-rose-400 font-medium flex items-center justify-center md:justify-start gap-1">
                                            ❤️ {activeDetailSong.likeCount}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-neutral-500 mb-1">Trạng thái</p>
                                        <p className={`text-sm font-medium ${activeDetailSong.status === "Lưu trữ" ? "text-neutral-400" : "text-emerald-400"}`}>
                                            {activeDetailSong.status}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Close Button */}
                            <button 
                                onClick={() => setActiveDetailSong(null)}
                                className="absolute top-4 right-4 text-neutral-500 hover:text-white bg-neutral-900/50 hover:bg-neutral-800 p-2 rounded-full transition-colors"
                                aria-label="Đóng chi tiết"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Glassmorphic Action Confirmation Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-opacity duration-300">
                    <div className="bg-[#121214] border border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl transform scale-100 transition-transform duration-300">
                        {/* Status bar dynamic color */}
                        <div className={`h-1.5 w-full ${selectedMusic?.status === "Lưu trữ" ? "bg-emerald-500" : "bg-amber-500"}`} />
                        
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-neutral-100 flex items-center gap-2">
                                    ⚠️ Xác nhận thay đổi
                                </h3>
                                <button 
                                    onClick={() => setShowModal(false)}
                                    className="text-neutral-500 hover:text-neutral-300 transition-colors"
                                >
                                    ✕
                                </button>
                            </div>
                            
                            <div className="text-neutral-300 text-sm leading-relaxed mb-6">
                                Bạn có chắc chắn muốn chuyển trạng thái của bài hát:
                                <div className="my-3 p-3 bg-neutral-900/80 border border-neutral-800 rounded-lg text-center">
                                    <span className="text-base font-bold text-emerald-400">"{selectedMusic?.title}"</span>
                                    <span className="text-xs text-neutral-500 block mt-1">Của {selectedMusic?.artist}</span>
                                </div>
                                sang trạng thái <strong className={selectedMusic?.status === "Lưu trữ" ? "text-emerald-400" : "text-amber-400"}>
                                    {selectedMusic?.status === "Lưu trữ" ? "Công khai" : "Lưu trữ"}
                                </strong> không?
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    className="px-4 py-2 bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-300 rounded-full font-medium text-xs transition-colors cursor-pointer"
                                    onClick={() => setShowModal(false)}
                                >
                                    Hủy bỏ
                                </button>
                                <button
                                    type="button"
                                    className={`px-5 py-2 text-xs font-bold rounded-full text-neutral-950 transition-all duration-300 cursor-pointer ${
                                        selectedMusic?.status === "Lưu trữ" 
                                            ? "bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
                                            : "bg-amber-500 hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                                    }`}
                                    onClick={handleConfirmStatusChange}
                                >
                                    Xác nhận
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
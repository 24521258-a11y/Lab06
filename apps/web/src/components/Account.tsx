import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "@firebase/auth";
import { X, LogIn } from "lucide-react";
import { localLab } from "../lib/mode";
import { auth } from "../lib/auth";
import { credentials, registration } from "../lib/schema";

export function Account() {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [register, setRegister] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!auth);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (auth)
      return onAuthStateChanged(
        auth,
        (u) => {
          setUser(u);
          setLoading(false);
        },
        () => {
          setLoading(false);
          setNotice("Lỗi kết nối Firebase.");
        },
      );
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const result = (register ? registration : credentials).safeParse(
      Object.fromEntries(new FormData(form)),
    );
    if (!result.success) return setNotice(result.error.issues[0].message);
    if (!auth)
      return setNotice("Dữ liệu hợp lệ. Demo không tạo phiên đăng nhập.");
    setBusy(true);
    try {
      const action = register
        ? createUserWithEmailAndPassword
        : signInWithEmailAndPassword;
      await action(auth, result.data.email, result.data.password);
      dialog.current?.close();
    } catch {
      setNotice("Xác thực thất bại. Kiểm tra tài khoản và kết nối.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {user && auth ? (
        <button
          onClick={() =>
            auth && signOut(auth).catch(() => setNotice("Không thể đăng xuất."))
          }
        >
          Đăng xuất
        </button>
      ) : (
        <button
          className="primary"
          disabled={loading}
          onClick={() => dialog.current?.showModal()}
        >
          <LogIn size={17} />
          {loading ? "Đang tải…" : "Đăng nhập"}
        </button>
      )}
      {notice && !dialog.current?.open && <small role="alert">{notice}</small>}
      <dialog
        ref={dialog}
        aria-labelledby={id}
        onClose={() => {
          setNotice("");
          setRegister(false);
          dialog.current?.querySelector("form")?.reset();
        }}
      >
        <button
          className="close"
          aria-label="Đóng"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2 id={id}>{register ? "Đăng ký" : "Đăng nhập"}</h2>
        {localLab && <p>Firebase Auth Emulator · Dùng tài khoản thử.</p>}
        {!auth && <p>Demo · Chỉ kiểm tra biểu mẫu. Dùng dữ liệu giả.</p>}
        <form onSubmit={submit} noValidate>
          <label htmlFor={id + "e"}>Email</label>
          <input id={id + "e"} type="email" name="email" autoComplete="email" />
          <label htmlFor={id + "p"}>Mật khẩu</label>
          <input
            id={id + "p"}
            name="password"
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
          />
          {notice && <p role="alert">{notice}</p>}
          <button className="primary" disabled={busy}>
            {busy ? "Đang xử lý…" : register ? "Tạo tài khoản" : "Tiếp tục"}
          </button>
        </form>
        <button
          disabled={busy}
          onClick={() => {
            setRegister(!register);
            setNotice("");
          }}
        >
          {register ? "Quay lại đăng nhập" : "Đăng ký"}
        </button>
      </dialog>
    </>
  );
}

import React, { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthProvider.jsx";
import defaultAvatar from "/assets/my_profile.webp";
import { FaCamera } from "react-icons/fa6";
import { IoArrowBack, IoMailOutline } from "react-icons/io5";

function Signup() {
  const [authUser, setAuthUser] = useAuth();
  const [profilePic, setProfilePic] = useState("");
  const [step, setStep] = useState(1); // 1: Registration Form, 2: Email OTP Verification
  const [otp, setOtp] = useState("");
  const [pendingUser, setPendingUser] = useState(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();
  const password = watch("password");

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, JPEG, WEBP)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfilePic(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const requestOtp = async (email) => {
    setIsSendingOtp(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/user/send-otp`,
        { email },
        { withCredentials: true }
      );
      toast.success(response.data?.message || "OTP sent to your email!");
      setResendTimer(60);
      return true;
    } catch (error) {
      const msg = error?.response?.data?.message || "Failed to send OTP";
      toast.error("Error : " + msg);
      return false;
    } finally {
      setIsSendingOtp(false);
    }
  };

  const onSubmitStep1 = async (data) => {
    const userInfo = {
      fullname: data.fullname,
      email: data.email.trim().toLowerCase(),
      password: data.password,
      confirmpassword: data.confirmpassword,
      profilePic: profilePic || "",
    };

    const sent = await requestOtp(userInfo.email);
    if (sent) {
      setPendingUser(userInfo);
      setOtp("");
      setStep(2);
    }
  };

  const handleVerifyAndSignup = async (e) => {
    e.preventDefault();
    if (!otp.trim() || otp.trim().length < 6) {
      toast.error("Please enter the 6-digit OTP sent to your email");
      return;
    }

    setIsVerifying(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/user/signup`,
        { ...pendingUser, otp: otp.trim() },
        { withCredentials: true }
      );
      if (response.data) {
        toast.success("Email verified & Signup successful!");
      }
      localStorage.setItem("messanger", JSON.stringify(response.data));
      setAuthUser(response.data);
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      const msg = error?.response?.data?.message || "Verification failed";
      toast.error("Error : " + msg);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row items-center justify-center min-h-screen w-full p-4 sm:p-6 bg-slate-900 text-white gap-4 md:gap-8">
      {/* On desktop show side navbar */}
      <div className="hidden md:flex h-screen items-center">
        <Navbar />
      </div>

      <div className="w-full max-w-md py-4">
        {/* On mobile show home / brand link */}
        <div className="md:hidden flex items-center justify-between mb-4 px-1">
          <Link
            to="/"
            className="text-xl font-bold text-orange-400 flex items-center gap-2"
          >
            ChitChat
          </Link>
          <Link
            to="/login"
            className="text-xs text-orange-300 hover:underline"
          >
            Already have an account?
          </Link>
        </div>

        {step === 1 ? (
          <form
            onSubmit={handleSubmit(onSubmitStep1)}
            className="w-full bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-4 shadow-2xl backdrop-blur-sm"
          >
            <div className="text-center space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Create Account
              </h1>
              <p className="text-xs sm:text-sm text-gray-400">
                Sign up to start chatting with friends
              </p>
            </div>

            {/* Profile Image Upload Option */}
            <div className="flex flex-col items-center justify-center gap-2 pt-1 pb-2">
              <div
                className="relative cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
                title="Click to choose profile picture (optional)"
              >
                <div className="avatar">
                  <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full ring-4 ring-orange-400 ring-offset-2 ring-offset-slate-900 overflow-hidden shadow-lg">
                    <img
                      src={profilePic || defaultAvatar}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = defaultAvatar;
                      }}
                    />
                  </div>
                </div>
                <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <FaCamera className="text-xl" />
                </div>
              </div>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-orange-300 hover:underline font-medium"
              >
                {profilePic ? "Change Photo" : "Upload Photo (Optional)"}
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="input input-bordered flex items-center gap-2 bg-slate-900/80 border-slate-700 focus-within:border-orange-400 rounded-xl">
                  <input
                    type="text"
                    required
                    className="grow text-sm sm:text-base text-white placeholder-gray-400"
                    name="fullname"
                    placeholder="Full Name"
                    {...register("fullname", { required: "Full name is required" })}
                  />
                </label>
                {errors.fullname && (
                  <p className="text-red-400 text-xs mt-1 px-1">
                    {errors.fullname.message}
                  </p>
                )}
              </div>

              <div>
                <label className="input input-bordered flex items-center gap-2 bg-slate-900/80 border-slate-700 focus-within:border-orange-400 rounded-xl">
                  <input
                    type="email"
                    required
                    className="grow text-sm sm:text-base text-white placeholder-gray-400"
                    name="email"
                    placeholder="Gmail / Email address"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: "Invalid email address",
                      },
                    })}
                  />
                </label>
                {errors.email && (
                  <p className="text-red-400 text-xs mt-1 px-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="input input-bordered flex items-center gap-2 bg-slate-900/80 border-slate-700 focus-within:border-orange-400 rounded-xl">
                  <input
                    required
                    type="password"
                    className="grow text-sm sm:text-base text-white placeholder-gray-400"
                    placeholder="Password"
                    name="password"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 5,
                        message: "Password must be at least 5 characters",
                      },
                    })}
                  />
                </label>
                {errors.password && (
                  <p className="text-red-400 text-xs mt-1 px-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label className="input input-bordered flex items-center gap-2 bg-slate-900/80 border-slate-700 focus-within:border-orange-400 rounded-xl">
                  <input
                    required
                    type="password"
                    className="grow text-sm sm:text-base text-white placeholder-gray-400"
                    placeholder="Confirm Password"
                    name="confirmpassword"
                    {...register("confirmpassword", {
                      required: "Please confirm your password",
                      validate: (value) =>
                        value === password || "Passwords do not match",
                    })}
                  />
                </label>
                {errors.confirmpassword && (
                  <p className="text-red-400 text-xs mt-1 px-1">
                    {errors.confirmpassword.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                disabled={isSendingOtp}
                className="btn bg-orange-400 hover:bg-orange-300 text-black font-semibold border-none flex-1 rounded-xl shadow-md active:scale-95 transition-all disabled:bg-slate-700 disabled:text-gray-400"
              >
                {isSendingOtp ? (
                  <>
                    <span className="loading loading-spinner loading-xs"></span>
                    Sending OTP...
                  </>
                ) : (
                  "Verify Email & Continue"
                )}
              </button>
              <button
                type="reset"
                disabled={isSendingOtp}
                className="btn btn-outline border-slate-600 hover:bg-slate-700 text-gray-300 flex-1 rounded-xl"
              >
                Reset
              </button>
            </div>

            <div className="text-center pt-2 border-t border-slate-700/60">
              <p className="text-xs sm:text-sm text-gray-400">
                Already have an account?{" "}
                <Link to="/login" className="text-orange-400 hover:underline font-semibold">
                  Login
                </Link>
              </p>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleVerifyAndSignup}
            className="w-full bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-orange-300 transition-colors"
            >
              <IoArrowBack /> Change Email
            </button>

            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded-full bg-orange-400/20 text-orange-400 flex items-center justify-center text-2xl">
                <IoMailOutline />
              </div>
              <h1 className="text-2xl font-extrabold text-white">
                Verify Your Email
              </h1>
              <p className="text-xs sm:text-sm text-gray-400">
                We sent a 6-digit OTP to{" "}
                <span className="text-orange-300 font-medium break-all">
                  {pendingUser?.email}
                </span>
              </p>
            </div>

            <div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit OTP"
                className="input input-bordered w-full text-center text-xl tracking-[0.4em] font-bold bg-slate-900/80 border-slate-700 focus:border-orange-400 rounded-xl text-white placeholder:text-sm placeholder:tracking-normal placeholder:font-normal"
              />
            </div>

            <button
              type="submit"
              disabled={isVerifying || otp.length < 6}
              className="btn w-full bg-orange-400 hover:bg-orange-300 text-black font-semibold border-none rounded-xl shadow-md active:scale-95 transition-all disabled:bg-slate-700 disabled:text-gray-400"
            >
              {isVerifying ? (
                <>
                  <span className="loading loading-spinner loading-xs"></span>
                  Verifying...
                </>
              ) : (
                "Verify OTP & Sign Up"
              )}
            </button>

            <div className="text-center text-xs sm:text-sm text-gray-400 pt-1">
              Didn't receive the code?{" "}
              {resendTimer > 0 ? (
                <span className="text-gray-500">Resend in {resendTimer}s</span>
              ) : (
                <button
                  type="button"
                  disabled={isSendingOtp}
                  onClick={() => requestOtp(pendingUser?.email)}
                  className="text-orange-400 hover:underline font-semibold"
                >
                  {isSendingOtp ? "Sending..." : "Resend OTP"}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Signup;

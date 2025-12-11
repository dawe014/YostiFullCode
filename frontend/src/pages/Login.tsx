// src/pages/Login.tsx
import React, { useEffect } from "react";
import { Form, Input, Button, message } from "antd";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/BackgroundLayout";
import { useAuthStore } from "../store/useAuthStore";
import type { Role } from "../components/Sidebar";

interface LoginProps {
  setRole: React.Dispatch<React.SetStateAction<Role | null>>;
}

// ⬇️ Strong Type for Form Values
interface LoginFormValues {
  email: string;
  password: string;
}

const Login: React.FC<LoginProps> = ({ setRole }) => {
  const navigate = useNavigate();
  const { login, isLoading, error, clearError, role, isAuthenticated } =
    useAuthStore();

  // Clear errors when component mounts
  useEffect(() => {
    clearError();
  }, [clearError]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && role) {
      navigateByRole(role);
    }
  }, [isAuthenticated, role, navigate]);

  // Helper function to navigate based on role
  const navigateByRole = (userRole: string) => {
    switch (userRole) {
      case "admin":
        navigate("/admin/dashboard");
        break;
      case "student":
        navigate("/student/dashboard");
        break;
      case "super-admin":
        navigate("/superadmin/dashboard");
        break;
      case "supplier":
        navigate("/supplier/dashboard");
        break;
      case "buyer":
        navigate("/buyer/dashboard");
        break;
      case "logistics":
        navigate("/logistics/dashboard");
        break;
      default:
        navigate("/buyer/dashboard");
    }
  };

  // ⬇️ No "any", we use LoginFormValues
  const onFinish = async (values: LoginFormValues) => {
    clearError();

    try {
      await login(values);

      // Get the updated role from the store after login
      const currentRole = useAuthStore.getState().role;
      if (currentRole) {
        setRole(currentRole as Role);
        message.success(`Welcome back!`);
        navigateByRole(currentRole);
      }
    } catch (error: any) {
      console.error("Login error:", error);
      const errorMsg =
        error?.msg || error?.message || "Invalid email or password";
      message.error(errorMsg);
    }
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
        <h2 className="text-3xl font-extrabold mb-6 text-center text-[#0F3952]">
          Login
        </h2>

        {/* Add generic type <LoginFormValues> */}
        <Form<LoginFormValues> layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, type: "email", message: "Enter a valid email" },
            ]}
          >
            <Input className="focus:border-[#FFD700] focus:ring-[#FFD700]" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: "Enter your password" }]}
          >
            <Input.Password className="focus:border-[#FFD700] focus:ring-[#FFD700]" />
          </Form.Item>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={isLoading}
              className="!bg-[#0F3952] border-2 border-[#FFD700] text-[#FFD700] hover:bg-[#0b2c3e] transition-all duration-300"
            >
              Login
            </Button>
          </Form.Item>
        </Form>

        <p className="text-center text-black mt-4">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/register")}
            className="text-[#0F3952] font-semibold cursor-pointer hover:underline"
          >
            Register
          </span>
        </p>
      </div>
    </AuthLayout>
  );
};

export default Login;

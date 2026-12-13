import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { BiEnvelope, BiHide, BiLockAlt, BiShow } from "react-icons/bi";
import { LoginCredentials, loginCredentialsSchema } from "../models/auth";
import { useAuth } from "../hooks/useAuth";
import { AuthLayout } from "../components/auth/AuthLayout";
import { Button } from "../components/ui/Button";
import { TextInput } from "../components/ui/FormControls";

export const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginCredentialsSchema),
  });

  const { login } = useAuth();

  const onSubmit = async (data: LoginCredentials) => {
    try {
      await login(data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <AuthLayout
      title="Bienvenido de nuevo"
      footer={
        <p>
          ¿No tienes una cuenta?{" "}
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200"
          >
            Regístrate
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <TextInput
          id="email1"
          type="email"
          label="Correo electrónico"
          placeholder="tu@correo.com"
          icon={<BiEnvelope />}
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <TextInput
          id="password1"
          type={showPassword ? "text" : "password"}
          label="Contraseña"
          placeholder="Tu contraseña"
          icon={<BiLockAlt />}
          autoComplete="current-password"
          error={errors.password?.message}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={
                showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              className="grid h-7 w-7 place-items-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            >
              {showPassword ? <BiHide size={18} /> : <BiShow size={18} />}
            </button>
          }
          {...register("password")}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isSubmitting}
          className="mt-2"
        >
          Iniciar sesión
        </Button>
      </form>
    </AuthLayout>
  );
};

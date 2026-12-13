import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BiEnvelope,
  BiHide,
  BiLockAlt,
  BiShow,
  BiUser,
} from "react-icons/bi";
import { Credentials, credentialsSchema } from "../models/auth";
import { useAuth } from "../hooks/useAuth";
import { useStore } from "../store/store";
import { AuthLayout } from "../components/auth/AuthLayout";
import { Button } from "../components/ui/Button";
import { TextInput } from "../components/ui/FormControls";

export const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Credentials>({ resolver: zodResolver(credentialsSchema) });

  const { register: registerUser } = useAuth();
  const isLoading = useStore((s) => s.isLoading);

  const onSubmit = async (data: Credentials) => {
    try {
      const ok = await registerUser(data);

      if (ok) {
        reset();
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <AuthLayout
      title="Crea tu cuenta"
      footer={
        <p>
          ¿Ya tienes una cuenta?{" "}
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200"
          >
            Inicia sesión
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <TextInput
          id="userName"
          type="text"
          label="Nombre"
          placeholder="Tu nombre completo"
          icon={<BiUser />}
          autoComplete="name"
          disabled={isLoading}
          error={errors.userName?.message}
          {...register("userName")}
        />

        <TextInput
          id="email1"
          type="email"
          label="Correo electrónico"
          placeholder="tu@correo.com"
          icon={<BiEnvelope />}
          autoComplete="email"
          disabled={isLoading}
          error={errors.email?.message}
          {...register("email")}
        />

        <TextInput
          id="password1"
          type={showPassword ? "text" : "password"}
          label="Contraseña"
          placeholder="Crea una contraseña segura"
          icon={<BiLockAlt />}
          autoComplete="new-password"
          disabled={isLoading}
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
          loading={isLoading}
          className="mt-2"
        >
          {isLoading ? "Registrando..." : "Crear cuenta"}
        </Button>
      </form>
    </AuthLayout>
  );
};

"use client";

import { useState } from "react";
import { Mail, Check } from "lucide-react";
import { AnimatedSection } from "@/components/ui/animated-section";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro ao enviar mensagem.");
      }

      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar mensagem.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatedSection
      id="contato"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-xl lg:text-2xl text-texto-principal font-bold">
          Tem alguma <span className="text-turquesa-dark">dúvida</span>?
        </h2>
        <p className="text-xs lg:text-sm tracking-wider text-texto-terciario">
          Mande sua pergunta diretamente para a gente. Respondemos em até 24h.
        </p>
      </div>

      <div className="bg-white squircle-border p-6 md:p-8 shadow-md border border-borda-med">
        {!submitted ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input
                id="contact-name"
                name="name"
                type="text"
                label="Nome"
                tone="light"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Seu nome"
                ariaDescribedBy={error ? "contact-form-error" : undefined}
              />

              <Input
                id="contact-email"
                name="email"
                type="email"
                label="Email"
                tone="light"
                required
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="seuemail@exemplo.com"
                ariaDescribedBy={error ? "contact-form-error" : undefined}
              />
            </div>

            <Input
              id="contact-subject"
              name="subject"
              type="text"
              label="Assunto"
              labelBadge={<span className="text-texto-terciario font-normal">(opcional)</span>}
              tone="light"
              maxLength={150}
              value={form.subject}
              onChange={handleChange}
              placeholder="Ex: Dúvida sobre o material"
              ariaDescribedBy={error ? "contact-form-error" : undefined}
            />

            <div>
              <label htmlFor="contact-message" className="block text-xs sm:text-sm font-medium text-texto-secundario mb-1.5">
                Mensagem
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                value={form.message}
                onChange={handleChange}
                placeholder="Escreva sua dúvida aqui..."
                rows={5}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "contact-form-error" : undefined}
                className="w-full bg-white text-sm text-texto-principal placeholder:text-texto-terciario squircle-border border border-borda-forte p-4 focus:border-turquesa-deep transition-colors resize-y min-h-[120px]"
              />
            </div>

            {error && (
              <p id="contact-form-error" role="alert" className="text-sm text-red-700 bg-red-50 squircle-border-sm p-3 border border-red-200">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              loadingName="Enviando..."
              className="shadow-none px-8"
            >
              <Mail size={18} aria-hidden="true" />
              <span>Enviar mensagem</span>
            </Button>
          </form>
        ) : (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-turquesa-dark/10 flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-turquesa-dark" strokeWidth={2.5} />
            </div>
            <h3 className="text-xl font-bold text-texto-principal">Mensagem enviada!</h3>
            <p className="text-sm text-texto-secundario max-w-md mx-auto">
              Obrigada, <strong>{form.name.split(" ")[0]}</strong>! Recebemos sua mensagem e responderemos em breve pelo email <strong>{form.email}</strong>.
            </p>
          </div>
        )}
      </div>
    </AnimatedSection>
  );
}

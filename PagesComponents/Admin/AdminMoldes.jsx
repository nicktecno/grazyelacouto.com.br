import React, { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import * as S from "./style";
import FilesListEditor from "./FilesListEditor";
import OrdersPanel from "./OrdersPanel";
import MoldeAssistantPanel from "./MoldeAssistantPanel";
import { normalizeFilesArray } from "../../lib/moldeUtils";
import { applyMoldeDraftToForm } from "../../lib/ai/applyMoldeDraft";
import { readAdminSaveResponse } from "../../lib/adminSaveResponse";

const PRESET_CATEGORIES = [
  "Blazers",
  "Camisas",
  "Saias",
  "Blusas",
  "Vestidos",
  "Calças",
  "Macacões",
  "Casacos",
  "Outros",
];

const PRESET_IMAGES = [
  { label: "Blazer Russo", path: "/images/bio/molde_blazer_russo.webp" },
  { label: "Camisa Clássica", path: "/images/bio/molde_camisa_classica.webp" },
  { label: "Saia Enviesada", path: "/images/bio/molde_saia_enviesada.webp" },
  { label: "Blusa Simples", path: "/images/bio/molde_blusa_simples.webp" },
  { label: "Alfaiataria", path: "/images/bio/alfaiataria.jpeg" },
  { label: "Blazer Geral", path: "/images/bio/blazer.jpeg" },
  { label: "Modelagem & Costura", path: "/images/bio/modelagem_costura.jpeg" },
];

const INITIAL_FORM = {
  id: "",
  title: "",
  category: "Blusas",
  customCategory: "",
  sizes: "Tamanhos 38 ao 54",
  checkoutType: "stripe", // 'stripe' | 'hotmart'
  price: "37.00",
  compareAtPrice: "",
  promoEnabled: false,
  badgeLancamento: false,
  badgePromocao: false,
  pdfFile: "",
  files: [
    { id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" },
  ],
  buyUrl: "",
  image: "/images/bio/molde_blusa_simples.webp",
  gallery: [],
  technicalDrawing: "",
  difficulty: "Intermediário",
  recommendedFabrics: "",
  fabricConsumption: "",
  easeNotes: "",
  alt: "",
  description: "",
  features: [
    "Grade completa do tamanho 38 ao 54",
    "Arquivo PDF pronto para imprimir em folha A4 com gabarito",
    "Acesso imediato na Área da Aluna e no e-mail logo após a confirmação",
  ],
  hasVariations: false,
  optionGroups: [],
  variations: [],
};

export default function AdminMoldes() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [moldes, setMoldes] = useState([]);
  const [loadingMoldes, setLoadingMoldes] = useState(false);
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isModalOpen]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [imageTab, setImageTab] = useState("upload"); // 'upload' | 'url' | 'preset'
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingExtraImage, setUploadingExtraImage] = useState(false);
  const [uploadingTechDrawing, setUploadingTechDrawing] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState("catalog"); // 'catalog' | 'orders'
  const fileInputRef = useRef(null);
  const pdfInputRef = useRef(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingVarPdfIndex, setUploadingVarPdfIndex] = useState(null);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3800);
  };

  // 1. Checar autenticação inicial
  useEffect(() => {
    fetch("/api/admin/auth")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.authenticated) {
          setIsAuthenticated(true);
          loadMoldes();
        }
      })
      .catch(() => {})
      .finally(() => {
        setCheckingAuth(false);
      });
  }, []);

  const loadMoldes = async () => {
    setLoadingMoldes(true);
    try {
      const res = await fetch("/api/admin/moldes");
      if (res.ok) {
        const data = await res.json();
        setMoldes(data.moldes || []);
      } else {
        showToast("Erro ao carregar moldes", "error");
      }
    } catch (e) {
      showToast("Falha de rede ao carregar moldes", "error");
    } finally {
      setLoadingMoldes(false);
    }
  };

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        loadMoldes();
      } else {
        setLoginError(data.error || "Senha incorreta. Tente novamente.");
      }
    } catch (err) {
      setLoginError("Erro ao conectar com o servidor.");
    } finally {
      setLoginLoading(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setIsAuthenticated(false);
    setMoldes([]);
  };

  // Abrir Modal para criar novo
  const openCreateFormState = () => ({
    ...INITIAL_FORM,
    id: "",
    files: [
      { id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" },
    ],
    gallery: [],
    features: [...INITIAL_FORM.features],
    optionGroups: [],
    variations: [],
  });

  const handleOpenCreate = () => {
    setFormData(openCreateFormState());
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleAssistantApplyDraft = (draft) => {
    const base = openCreateFormState();
    setFormData(applyMoldeDraftToForm(base, draft));
    setIsEditing(false);
    setIsModalOpen(true);
    showToast("Rascunho do assistente aplicado — revise e salve o molde.");
  };

  // Abrir Modal para editar
  const handleOpenEdit = (molde) => {
    const isCustomCat = !PRESET_CATEGORIES.includes(molde.category);
    const rootFiles = normalizeFilesArray(molde);
    setFormData({
      id: molde.id || "",
      title: molde.title || "",
      category: isCustomCat ? "Outros" : molde.category || "Outros",
      customCategory: isCustomCat ? molde.category : "",
      sizes: molde.sizes || "Tamanhos 38 ao 54",
      checkoutType: molde.checkoutType || "stripe",
      price: molde.price || "37.00",
      compareAtPrice: molde.compareAtPrice || "",
      promoEnabled: Boolean(molde.promoEnabled),
      badgeLancamento: Boolean(molde.badgeLancamento),
      badgePromocao: Boolean(molde.badgePromocao),
      pdfFile: molde.pdfFile || "",
      files:
        rootFiles.length > 0
          ? rootFiles
          : [{ id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" }],
      buyUrl: molde.buyUrl || "",
      image: molde.image || "/images/bio/molde_blusa_simples.webp",
      gallery: Array.isArray(molde.gallery) ? [...molde.gallery] : [],
      technicalDrawing: molde.technicalDrawing || "",
      difficulty: molde.difficulty || "Intermediário",
      recommendedFabrics: molde.recommendedFabrics || "",
      fabricConsumption: molde.fabricConsumption || "",
      easeNotes: molde.easeNotes || "",
      alt: molde.alt || "",
      description: molde.description || "",
      features:
        Array.isArray(molde.features) && molde.features.length > 0
          ? [...molde.features]
          : [...INITIAL_FORM.features],
      hasVariations: Boolean(
        molde.hasVariations &&
          Array.isArray(molde.variations) &&
          molde.variations.length > 0
      ),
      optionGroups: Array.isArray(molde.optionGroups)
        ? molde.optionGroups.map((g, idx) => ({
            id: g.id || `grp-${idx + 1}`,
            name: g.name || "",
            valuesText: Array.isArray(g.values) ? g.values.join(", ") : "",
          }))
        : [],
      variations:
        Array.isArray(molde.variations) && molde.variations.length > 0
          ? JSON.parse(JSON.stringify(molde.variations)).map((v) => {
              const vFiles = normalizeFilesArray(v);
              return {
                ...v,
                pdfFile: v.pdfFile || "",
                files:
                  vFiles.length > 0
                    ? vFiles
                    : [{ id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" }],
                selectedOptions: v.selectedOptions || {},
              };
            })
          : [],
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  // Duplicar produto
  const handleDuplicate = (molde) => {
    const rootFiles = normalizeFilesArray(molde);
    setFormData({
      id: "",
      title: `${molde.title} (Cópia)`,
      category: PRESET_CATEGORIES.includes(molde.category)
        ? molde.category
        : "Outros",
      customCategory: !PRESET_CATEGORIES.includes(molde.category)
        ? molde.category
        : "",
      sizes: molde.sizes || "",
      checkoutType: molde.checkoutType || "stripe",
      price: molde.price || "37.00",
      compareAtPrice: molde.compareAtPrice || "",
      promoEnabled: Boolean(molde.promoEnabled),
      badgeLancamento: Boolean(molde.badgeLancamento),
      badgePromocao: Boolean(molde.badgePromocao),
      pdfFile: molde.pdfFile || "",
      files:
        rootFiles.length > 0
          ? rootFiles
          : [{ id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" }],
      buyUrl: molde.buyUrl || "",
      image: molde.image || "",
      gallery: Array.isArray(molde.gallery) ? [...molde.gallery] : [],
      technicalDrawing: molde.technicalDrawing || "",
      difficulty: molde.difficulty || "Intermediário",
      recommendedFabrics: molde.recommendedFabrics || "",
      fabricConsumption: molde.fabricConsumption || "",
      easeNotes: molde.easeNotes || "",
      alt: molde.alt ? `${molde.alt} (Cópia)` : "",
      description: molde.description || "",
      features: [...(molde.features || [])],
      hasVariations: Boolean(molde.hasVariations),
      optionGroups: Array.isArray(molde.optionGroups)
        ? molde.optionGroups.map((g, idx) => ({
            id: g.id || `grp-${idx + 1}`,
            name: g.name || "",
            valuesText: Array.isArray(g.values) ? g.values.join(", ") : "",
          }))
        : [],
      variations: JSON.parse(JSON.stringify(molde.variations || [])).map((v) => {
        const vFiles = normalizeFilesArray(v);
        return {
          ...v,
          pdfFile: v.pdfFile || "",
          files:
            vFiles.length > 0
              ? vFiles
              : [{ id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" }],
          selectedOptions: v.selectedOptions || {},
        };
      }),
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  // Excluir molde
  const handleDelete = async (molde) => {
    const confirm = window.confirm(
      `Deseja realmente excluir o molde "${molde.title}"? Esta ação removerá o produto da vitrine.`
    );
    if (!confirm) return;

    try {
      const res = await fetch(`/api/admin/moldes?id=${encodeURIComponent(molde.id)}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setMoldes((prev) => prev.filter((m) => m.id !== molde.id));
        showToast("Molde excluído com sucesso!");
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao excluir molde", "error");
      }
    } catch (e) {
      showToast("Falha de rede ao excluir molde", "error");
    }
  };

  // Mover na ordenação
  const handleMove = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= moldes.length) return;

    const newMoldes = [...moldes];
    const [moved] = newMoldes.splice(index, 1);
    newMoldes.splice(targetIndex, 0, moved);

    setMoldes(newMoldes);

    try {
      const res = await fetch("/api/admin/moldes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moldes: newMoldes }),
      });

      if (res.ok) {
        showToast("Ordem dos produtos atualizada!");
      }
    } catch (e) {
      showToast("Erro ao salvar nova ordem", "error");
    }
  };

  // Upload de Imagem do computador
  const handleFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        const base64Data = reader.result;

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: base64Data,
            filename: file.name,
          }),
        });

        const data = await res.json();
        if (res.ok && data.url) {
          setFormData((prev) => ({
            ...prev,
            image: data.url,
            alt: prev.alt || `Molde Digital ${prev.title || "Grazyela Couto"}`,
          }));
          showToast("Imagem carregada com sucesso!");
        } else {
          showToast(data.error || "Erro no upload da imagem", "error");
        }
      } catch (err) {
        showToast("Falha ao enviar imagem", "error");
      } finally {
        setUploadingImage(false);
      }
    };

    reader.onerror = () => {
      showToast("Não foi possível ler o arquivo selecionado", "error");
      setUploadingImage(false);
    };

    reader.readAsDataURL(file);
  };

  // Upload do Arquivo PDF do Molde
  const handlePdfUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;

    setUploadingPdf(true);
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: reader.result,
            filename: file.name,
          }),
        });

        const data = await res.json();
        if (res.ok && data.url) {
          setFormData((prev) => ({ ...prev, pdfFile: data.url }));
          showToast("Arquivo PDF do molde enviado com sucesso!");
        } else {
          showToast(data.error || "Erro no upload do PDF", "error");
        }
      } catch (err) {
        showToast("Falha ao enviar arquivo PDF", "error");
      } finally {
        setUploadingPdf(false);
      }
    };

    reader.onerror = () => {
      showToast("Não foi possível ler o arquivo PDF", "error");
      setUploadingPdf(false);
    };

    reader.readAsDataURL(file);
  };

  // Upload do Arquivo PDF de uma Variação específica
  const handleVariationPdfUpload = (index, e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;

    setUploadingVarPdfIndex(index);
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: reader.result,
            filename: file.name,
          }),
        });

        const data = await res.json();
        if (res.ok && data.url) {
          handleUpdateVariation(index, "pdfFile", data.url);
          showToast(`PDF da variação #${index + 1} enviado com sucesso!`);
        } else {
          showToast(data.error || "Erro no upload do PDF da variação", "error");
        }
      } catch (err) {
        showToast("Falha ao enviar arquivo PDF da variação", "error");
      } finally {
        setUploadingVarPdfIndex(null);
      }
    };

    reader.onerror = () => {
      showToast("Não foi possível ler o arquivo PDF", "error");
      setUploadingVarPdfIndex(null);
    };

    reader.readAsDataURL(file);
  };

  // Upload de Foto Extra para a Galeria
  const handleExtraImageUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;

    setUploadingExtraImage(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: reader.result, filename: file.name }),
        });
        const data = await res.json();
        if (res.ok && data.url) {
          setFormData((prev) => ({
            ...prev,
            gallery: [...(prev.gallery || []), data.url],
          }));
          showToast("Foto adicionada à galeria!");
        } else {
          showToast(data.error || "Erro ao enviar foto", "error");
        }
      } catch {
        showToast("Falha ao enviar foto", "error");
      } finally {
        setUploadingExtraImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Upload de Desenho Técnico
  const handleTechDrawingUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;

    setUploadingTechDrawing(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: reader.result, filename: file.name }),
        });
        const data = await res.json();
        if (res.ok && data.url) {
          setFormData((prev) => ({ ...prev, technicalDrawing: data.url }));
          showToast("Desenho técnico enviado com sucesso!");
        } else {
          showToast(data.error || "Erro ao enviar desenho técnico", "error");
        }
      } catch {
        showToast("Falha ao enviar desenho técnico", "error");
      } finally {
        setUploadingTechDrawing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Grupos de Personalização Livre (ex: Tamanho, Estatura/Altura, Versão...)
  const handleAddOptionGroup = () => {
    setFormData((prev) => ({
      ...prev,
      optionGroups: [
        ...(prev.optionGroups || []),
        {
          id: `grp-${Date.now()}-${(prev.optionGroups || []).length + 1}`,
          name: (prev.optionGroups || []).length === 0 ? "Tamanho" : "Estatura / Altura",
          valuesText:
            (prev.optionGroups || []).length === 0
              ? "38, 40, 42, 44, Grade Completa"
              : "156-160 cm, 162-166 cm, 168-172 cm",
        },
      ],
    }));
  };

  const handleUpdateOptionGroup = (idx, field, value) => {
    setFormData((prev) => {
      const next = [...(prev.optionGroups || [])];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, optionGroups: next };
    });
  };

  const handleRemoveOptionGroup = (idx) => {
    setFormData((prev) => ({
      ...prev,
      optionGroups: (prev.optionGroups || []).filter((_, i) => i !== idx),
    }));
  };

  const handleGenerateCombinations = () => {
    const cleanGroups = (formData.optionGroups || [])
      .map((g) => ({
        name: String(g.name || "").trim(),
        values: String(g.valuesText || "")
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean),
      }))
      .filter((g) => g.name && g.values.length > 0);

    if (cleanGroups.length === 0) {
      showToast(
        "Preencha pelo menos um grupo de opção e seus valores separados por vírgula.",
        "error"
      );
      return;
    }

    // Produto cartesiano das opções selecionadas
    let combos = [{}];
    for (const grp of cleanGroups) {
      const nextCombos = [];
      for (const existing of combos) {
        for (const val of grp.values) {
          nextCombos.push({ ...existing, [grp.name]: val });
        }
      }
      combos = nextCombos;
    }

    if (combos.length > 80) {
      showToast(
        `Essa combinação geraria ${combos.length} variações. Reduza os valores para no máximo 80 por molde.`,
        "error"
      );
      return;
    }

    setFormData((prev) => {
      const existingVars = prev.variations || [];
      const tamanhoGroup = cleanGroups.find((g) => /tamanho|size|medida/i.test(g.name));
      const generated = combos.map((optMap, idx) => {
        const label = Object.entries(optMap)
          .map(([k, v]) => `${k}: ${v}`)
          .join(" · ");
        const shortSizeLabel =
          tamanhoGroup && cleanGroups.length === 1
            ? String(optMap[tamanhoGroup.name] || "").trim()
            : "";
        const displayName = shortSizeLabel || label;
        const sizeField =
          optMap.Tamanho ||
          optMap.tamanho ||
          (tamanhoGroup ? optMap[tamanhoGroup.name] : "") ||
          displayName;

        const match = existingVars.find((v) => {
          if (v.selectedOptions && Object.keys(v.selectedOptions).length > 0) {
            return Object.entries(optMap).every(
              ([k, val]) =>
                String(v.selectedOptions[k] || "").toLowerCase() ===
                String(val).toLowerCase()
            );
          }
          return String(v.name || "").toLowerCase() === label.toLowerCase();
        });

        if (match) {
          return {
            ...match,
            name: displayName,
            sizes: sizeField,
            selectedOptions: optMap,
          };
        }

        return {
          id: `var-${Date.now()}-${idx + 1}`,
          name: displayName,
          sizes: sizeField,
          selectedOptions: optMap,
          buyUrl: prev.buyUrl || "",
          pdfFile: "",
          files: [
            {
              id: "file-1",
              type: "a4",
              label: "Molde PDF (A4)",
              url: "",
              key: "",
              filename: "",
            },
          ],
          price: prev.price || "",
          badge: "",
        };
      });

      return { ...prev, variations: generated };
    });

    showToast(`${combos.length} combinações geradas! Agora suba os PDFs de cada uma.`);
  };

  /** Grade completa + tamanhos em letras (PP ao GG) */
  const handleApplyLetterGradePreset = () => {
    const letters = ["PP", "P", "M", "G", "GG"];
    const gradeLabel =
      formData.sizes?.trim() || "Tamanhos PP ao GG";
    const basePrice = formData.price || "37.00";
    const ts = Date.now();
    const fileTemplate = () => [
      {
        id: "file-1",
        type: "a4",
        label: "Molde PDF (A4)",
        url: "",
        key: "",
        filename: "",
      },
    ];

    const gradeVar = {
      id: `var-grade-${ts}`,
      name: "Grade Completa",
      sizes: gradeLabel,
      selectedOptions: { Formato: "Grade Completa" },
      buyUrl: formData.buyUrl || "",
      pdfFile: "",
      files: fileTemplate(),
      price: basePrice,
      badge: "Mais vendido",
    };

    const sizeVars = letters.map((letter, idx) => ({
      id: `var-${letter}-${ts}-${idx}`,
      name: letter,
      sizes: letter,
      selectedOptions: { Formato: "Tamanho avulso", Tamanho: letter },
      buyUrl: formData.buyUrl || "",
      pdfFile: "",
      files: fileTemplate(),
      price: basePrice,
      badge: "",
    }));

    setFormData((prev) => ({
      ...prev,
      sizes: /pp|gg|letra/i.test(gradeLabel)
        ? gradeLabel
        : "Tamanhos PP ao GG",
      hasVariations: true,
      variationUi: "grade_and_sizes",
      optionGroups: [],
      variations: [gradeVar, ...sizeVars],
    }));

    showToast(
      "Preset letras (PP–GG) aplicado. Ajuste a grade principal se precisar.",
      "success"
    );
  };

  /** Preset estilo Inaá: Grade completa + tamanhos 36–54 separados */
  const handleApplyGradeSizePreset = () => {
    const sizeNumbers = ["36", "38", "40", "42", "44", "46", "48", "50", "52", "54"];
    const gradeLabel = formData.sizes?.trim() || "Tamanhos 38 ao 54";
    const basePrice = formData.price || "37.00";
    const ts = Date.now();

    const fileTemplate = () => [
      {
        id: "file-1",
        type: "a4",
        label: "Molde PDF (A4)",
        url: "",
        key: "",
        filename: "",
      },
    ];

    const gradeVar = {
      id: `var-grade-${ts}`,
      name: "Grade Completa",
      sizes: gradeLabel,
      selectedOptions: { Formato: "Grade Completa" },
      buyUrl: formData.buyUrl || "",
      pdfFile: "",
      files: fileTemplate(),
      price: basePrice,
      badge: "Mais vendido",
    };

    const sizeVars = sizeNumbers.map((num, idx) => ({
      id: `var-${num}-${ts}-${idx}`,
      name: num,
      sizes: num,
      selectedOptions: { Formato: "Tamanho avulso", Tamanho: num },
      buyUrl: formData.buyUrl || "",
      pdfFile: "",
      files: fileTemplate(),
      price: basePrice,
      badge: "",
    }));

    setFormData((prev) => ({
      ...prev,
      hasVariations: true,
      variationUi: "grade_and_sizes",
      optionGroups: [],
      variations: [gradeVar, ...sizeVars],
    }));

    showToast(
      "Preset aplicado: Grade completa + tamanhos separados. Suba o PDF de cada variação.",
      "success"
    );
  };

  // Gerenciamento de Variações
  const handleAddVariation = () => {
    setFormData((prev) => ({
      ...prev,
      variations: [
        ...prev.variations,
        {
          id: `var-${Date.now()}-${prev.variations.length + 1}`,
          name: "",
          sizes: "",
          selectedOptions: {},
          buyUrl: prev.buyUrl || "",
          pdfFile: "",
          files: [
            {
              id: "file-1",
              type: "a4",
              label: "Molde PDF (A4)",
              url: "",
              key: "",
              filename: "",
            },
          ],
          price: prev.price || "",
          compareAtPrice: "",
          promoEnabled: false,
          badge: "",
        },
      ],
    }));
  };

  const handleUpdateVariation = (index, field, value) => {
    setFormData((prev) => {
      const list = [...prev.variations];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, variations: list };
    });
  };

  const handleRemoveVariation = (index) => {
    setFormData((prev) => {
      const list = prev.variations.filter((_, i) => i !== index);
      return { ...prev, variations: list };
    });
  };

  // Gerenciamento de Features (Bullets)
  const handleAddFeature = () => {
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, ""],
    }));
  };

  const handleUpdateFeature = (index, value) => {
    setFormData((prev) => {
      const list = [...prev.features];
      list[index] = value;
      return { ...prev, features: list };
    });
  };

  const handleRemoveFeature = (index) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  // Salvar Molde
  const handleSaveMolde = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      showToast("O título do produto é obrigatório", "error");
      return;
    }

    if (formData.checkoutType === "hotmart" && !formData.buyUrl.trim()) {
      showToast("O link de compra da Hotmart é obrigatório para este método", "error");
      return;
    }

    if (formData.checkoutType === "stripe" && !formData.price.trim()) {
      showToast("Informe o preço em Reais (R$) para o checkout da Stripe", "error");
      return;
    }

    // Se tem variações ativadas, validar que há pelo menos uma e que tem nome e PDF/Link
    if (formData.hasVariations) {
      if (formData.variations.length === 0) {
        showToast(
          "Você ativou variações. Adicione pelo menos uma variação ou desative a opção.",
          "error"
        );
        return;
      }
      for (const v of formData.variations) {
        if (!v.name.trim()) {
          showToast(
            "Preencha o nome de todas as variações cadastradas.",
            "error"
          );
          return;
        }
        if (
          formData.checkoutType === "stripe" &&
          normalizeFilesArray(v).length === 0
        ) {
          showToast(
            `Envie pelo menos um arquivo (PDF ou ZIP) para a variação "${v.name}" antes de salvar.`,
            "error"
          );
          return;
        }
        if (
          formData.checkoutType === "hotmart" &&
          !(v.buyUrl || "").trim()
        ) {
          showToast(
            `Informe o link de compra da variação "${v.name}" antes de salvar.`,
            "error"
          );
          return;
        }
      }
    }

    setSaving(true);

    const finalCategory =
      formData.category === "Outros" && formData.customCategory.trim()
        ? formData.customCategory.trim()
        : formData.category;

    const payload = {
      ...formData,
      category: finalCategory,
      features: formData.features.filter((f) => f && f.trim()),
    };

    try {
      const res = await fetch("/api/admin/moldes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await readAdminSaveResponse(res);
      if (data.success) {
        showToast(
          isEditing
            ? "Molde atualizado com sucesso!"
            : "Novo molde adicionado à vitrine!"
        );
        setIsModalOpen(false);
        loadMoldes();
      } else {
        showToast(data.error || "Erro ao salvar molde", "error");
      }
    } catch (err) {
      console.error("Falha de rede ao salvar molde:", err);
      showToast("Falha de rede ao salvar. Verifique sua conexão e tente novamente.", "error");
    } finally {
      setSaving(false);
    }
  };

  // Filtragem na busca
  const filteredList = useMemo(() => {
    if (!search.trim()) return moldes;
    const term = search.toLowerCase();
    return moldes.filter(
      (m) =>
        m.title?.toLowerCase().includes(term) ||
        m.category?.toLowerCase().includes(term) ||
        m.sizes?.toLowerCase().includes(term)
    );
  }, [moldes, search]);

  const stats = useMemo(() => {
    const total = moldes.length;
    const categoriesCount = new Set(moldes.map((m) => m.categoryKey)).size;
    const withVariations = moldes.filter(
      (m) =>
        m.hasVariations && Array.isArray(m.variations) && m.variations.length > 0
    ).length;
    return { total, categoriesCount, withVariations };
  }, [moldes]);

  // Se ainda estiver checando login inicial
  if (checkingAuth) {
    return (
      <S.AdminPage>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#7a7065",
            fontSize: "0.95rem",
          }}
        >
          Carregando painel administrativo...
        </div>
      </S.AdminPage>
    );
  }

  // TELA DE LOGIN
  if (!isAuthenticated) {
    return (
      <S.AdminPage>
        <S.LoginContainer>
          <S.LoginCard>
            <div className="brandLogo">
              <span className="icon">📐</span>
              <h1>Grazyela Couto</h1>
              <p>Painel Administrativo da Loja de Moldes</p>
            </div>

            <form onSubmit={handleLogin}>
              <div className="fieldGroup">
                <label htmlFor="password">Senha de Administrador</label>
                <input
                  id="password"
                  type="password"
                  placeholder="Digite sua senha de acesso"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              {loginError && <div className="errorMsg">{loginError}</div>}

              <button
                type="submit"
                className="btnLogin"
                disabled={loginLoading}
              >
                {loginLoading ? "Entrando..." : "Acessar Painel →"}
              </button>
            </form>

            <Link
              href="/moldes"
              prefetch={false}
              style={{
                fontSize: "0.82rem",
                color: "#7a7065",
                textDecoration: "none",
                marginTop: "0.5rem",
              }}
            >
              ← Voltar para a Loja de Moldes
            </Link>
          </S.LoginCard>
        </S.LoginContainer>
      </S.AdminPage>
    );
  }

  // DASHBOARD PRINCIPAL
  return (
    <S.AdminPage>
      {/* ── HEADER ── */}
      <S.Header>
        <S.HeaderInner>
          <S.HeaderTitle>
            <div className="logoBadge">📐</div>
            <div className="textGroup">
              <h1>Loja de Moldes · Painel de Administração</h1>
              <p>Gerencie produtos, imagens, tamanhos, links e variações</p>
            </div>
          </S.HeaderTitle>

          <S.HeaderActions>
            <Link
              href="/moldes"
              prefetch={false}
              target="_blank"
              rel="noopener noreferrer"
              className="btnStore"
            >
              <span>Ver Loja Ao Vivo</span>
              <span>↗</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btnLogout"
            >
              Sair
            </button>
          </S.HeaderActions>
        </S.HeaderInner>
      </S.Header>

      {/* ── MAIN ── */}
      <S.Main>
        {/* ABAS PRINCIPAIS DO ADMIN */}
        <div
          style={{
            display: "flex",
            gap: "0.6rem",
            marginBottom: "1.25rem",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveAdminTab("catalog")}
            style={{
              padding: "0.65rem 1.2rem",
              borderRadius: "999px",
              border:
                activeAdminTab === "catalog"
                  ? "1px solid #8f1a20"
                  : "1px solid #dfd6c9",
              background: activeAdminTab === "catalog" ? "#8f1a20" : "#ffffff",
              color: activeAdminTab === "catalog" ? "#ffffff" : "#4a4035",
              fontWeight: 700,
              fontSize: "0.88rem",
              cursor: "pointer",
            }}
          >
            📐 Catálogo de Moldes ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setActiveAdminTab("orders")}
            style={{
              padding: "0.65rem 1.2rem",
              borderRadius: "999px",
              border:
                activeAdminTab === "orders"
                  ? "1px solid #8f1a20"
                  : "1px solid #dfd6c9",
              background: activeAdminTab === "orders" ? "#8f1a20" : "#ffffff",
              color: activeAdminTab === "orders" ? "#ffffff" : "#4a4035",
              fontWeight: 700,
              fontSize: "0.88rem",
              cursor: "pointer",
            }}
          >
            🧾 Pedidos & Área da Aluna
          </button>
        </div>

        {activeAdminTab === "orders" ? (
          <OrdersPanel moldes={moldes} onToast={showToast} />
        ) : (
          <>
        {/* STATS */}
        <S.StatsBar>
          <div className="statCard">
            <div>
              <div className="label">Total de Moldes</div>
              <div className="value">{stats.total}</div>
            </div>
            <div className="icon">📦</div>
          </div>
          <div className="statCard">
            <div>
              <div className="label">Categorias Ativas</div>
              <div className="value">{stats.categoriesCount}</div>
            </div>
            <div className="icon">🏷️</div>
          </div>
          <div className="statCard">
            <div>
              <div className="label">Produtos c/ Variações</div>
              <div className="value">{stats.withVariations}</div>
            </div>
            <div className="icon">✨</div>
          </div>
        </S.StatsBar>

        <MoldeAssistantPanel onApplyDraft={handleAssistantApplyDraft} onPage />

        {/* TOOLBAR */}
        <S.ControlsBar>
          <div className="searchBox">
            <span className="searchIcon">🔍</span>
            <input
              type="text"
              placeholder="Pesquisar por título, categoria ou tamanho..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="btnCreate"
            onClick={handleOpenCreate}
          >
            <span>+</span>
            <span>Adicionar Novo Molde</span>
          </button>
        </S.ControlsBar>

        {/* LISTAGEM DE PRODUTOS */}
        {loadingMoldes ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "#7a7065" }}>
            Carregando catálogo de moldes...
          </div>
        ) : filteredList.length === 0 ? (
          <S.EmptyState>
            <span className="icon">✂️</span>
            <h3>Nenhum molde encontrado</h3>
            <p>
              {search
                ? "Nenhum molde corresponde à pesquisa digitada."
                : "Seu catálogo está vazio. Clique no botão acima para adicionar seu primeiro produto."}
            </p>
          </S.EmptyState>
        ) : (
          <S.ProductGrid>
            {filteredList.map((molde, index) => {
              const hasVars =
                Boolean(molde.hasVariations) &&
                Array.isArray(molde.variations) &&
                molde.variations.length > 0;

              return (
                <S.Card key={molde.id || index}>
                  <S.CardHeader>
                    <div className="thumbWrap">
                      <Image
                        src={molde.image}
                        alt={molde.alt || molde.title}
                        width={88}
                        height={88}
                        unoptimized={
                          typeof molde.image === "string" &&
                          (molde.image.startsWith("http") ||
                            molde.image.startsWith("data:"))
                        }
                      />
                    </div>

                    <div className="metaCol">
                      <div className="tags">
                        <span className="badgeCat">{molde.category}</span>
                        <span className="badgeSize">{molde.sizes}</span>
                        {molde.checkoutType === "stripe" ? (
                          <span
                            className="badgeSize"
                            style={{ background: "#ecfdf5", color: "#065f46" }}
                          >
                            💳 Stripe (R$ {molde.price || "37,00"})
                          </span>
                        ) : (
                          <span
                            className="badgeSize"
                            style={{ background: "#fef3c7", color: "#92400e" }}
                          >
                            🛒 Hotmart
                          </span>
                        )}
                      </div>
                      <h3 title={molde.title}>{molde.title}</h3>
                      <a
                        href={molde.buyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="linkUrl"
                        title={molde.buyUrl}
                      >
                        🔗 {molde.buyUrl}
                      </a>
                    </div>
                  </S.CardHeader>

                  <S.CardBody>
                    <p className="desc">{molde.description || "Sem descrição."}</p>

                    {hasVars ? (
                      <div>
                        <div className="variationsBadge">
                          <span>✨ Possui {molde.variations.length} variações:</span>
                        </div>
                        <div className="varChips" style={{ marginTop: "0.4rem" }}>
                          {molde.variations.map((v, vIdx) => (
                            <span key={v.id || vIdx} className="chip">
                              {v.name} {v.price && `(${v.price})`}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span
                        style={{
                          fontSize: "0.78rem",
                          color: "#8a7f73",
                          fontStyle: "italic",
                        }}
                      >
                        Produto único (sem variações)
                      </span>
                    )}
                  </S.CardBody>

                  <S.CardFooter>
                    <div className="orderButtons">
                      <button
                        type="button"
                        title="Mover para cima"
                        disabled={index === 0}
                        onClick={() => handleMove(index, -1)}
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        title="Mover para baixo"
                        disabled={index === filteredList.length - 1}
                        onClick={() => handleMove(index, 1)}
                      >
                        ▼
                      </button>
                    </div>

                    <div className="actionButtons">
                      <button
                        type="button"
                        className="btnEdit"
                        onClick={() => handleDuplicate(molde)}
                        title="Criar cópia deste molde"
                        style={{
                          background: "#faf8f5",
                          borderColor: "#dcd3c7",
                          color: "#4a4239",
                        }}
                      >
                        Duplicar
                      </button>
                      <button
                        type="button"
                        className="btnEdit"
                        onClick={() => handleOpenEdit(molde)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btnDelete"
                        onClick={() => handleDelete(molde)}
                      >
                        Excluir
                      </button>
                    </div>
                  </S.CardFooter>
                </S.Card>
              );
            })}
          </S.ProductGrid>
        )}
          </>
        )}
      </S.Main>

      {/* ── MODAL DE CRIAR / EDITAR ── */}
      {isModalOpen && (
        <S.ModalBackdrop>
          <S.ModalDialog
            as="form"
            onSubmit={handleSaveMolde}
            onClick={(e) => e.stopPropagation()}
          >
            <S.ModalHeader>
              <h2>{isEditing ? "Editar Molde" : "Novo Molde de Costura"}</h2>
            </S.ModalHeader>

            <S.ModalBody>
                {/* 1. TÍTULO E CATEGORIA */}
                <S.FormGroup>
                  <label htmlFor="molde-title">
                    Título do Molde <span className="req">*</span>
                  </label>
                  <input
                    id="molde-title"
                    type="text"
                    placeholder="Ex: Vestido Evasê com Manga Raglan"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                  />
                </S.FormGroup>

                <S.FormRow>
                  <S.FormGroup>
                    <label htmlFor="molde-category">
                      Categoria <span className="req">*</span>
                    </label>
                    <select
                      id="molde-category"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                    >
                      {PRESET_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </S.FormGroup>

                  <S.FormGroup>
                    <label htmlFor="molde-sizes">
                      Tamanho / Grade Principal <span className="req">*</span>
                    </label>
                    <input
                      id="molde-sizes"
                      type="text"
                      placeholder="Ex: Tamanhos 38 ao 54 ou Grade Multitamanhos"
                      value={formData.sizes}
                      onChange={(e) =>
                        setFormData({ ...formData, sizes: e.target.value })
                      }
                      required
                    />
                  </S.FormGroup>
                </S.FormRow>

                {formData.category === "Outros" && (
                  <S.FormGroup>
                    <label htmlFor="molde-custom-category">
                      Nome da Categoria Personalizada
                    </label>
                    <input
                      id="molde-custom-category"
                      type="text"
                      placeholder="Ex: Vestidos de Festa"
                      value={formData.customCategory}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          customCategory: e.target.value,
                        })
                      }
                    />
                  </S.FormGroup>
                )}

                {/* 2. MÉTODO DE VENDA E PAGAMENTO */}
                <S.FormRow>
                  <S.FormGroup>
                    <label htmlFor="molde-checkout-type">
                      Método de Venda / Checkout <span className="req">*</span>
                    </label>
                    <select
                      id="molde-checkout-type"
                      value={formData.checkoutType || "stripe"}
                      onChange={(e) =>
                        setFormData({ ...formData, checkoutType: e.target.value })
                      }
                    >
                      <option value="stripe">
                        💳 Stripe (Venda Direta no Site — Pix, Cartão, Repasse Nubank)
                      </option>
                      <option value="hotmart">
                        🛒 Hotmart (Link Externo de Checkout)
                      </option>
                    </select>
                  </S.FormGroup>

                  {formData.checkoutType === "stripe" ? (
                    <S.FormGroup>
                      <label htmlFor="molde-price">
                        Preço atual (R$) <span className="req">*</span>
                      </label>
                      <input
                        id="molde-price"
                        type="number"
                        step="0.01"
                        min="1"
                        placeholder="Ex: 37.00"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({ ...formData, price: e.target.value })
                        }
                        required
                      />
                    </S.FormGroup>
                  ) : (
                    <S.FormGroup>
                      <label htmlFor="molde-link">
                        Link de Compra da Hotmart <span className="req">*</span>
                      </label>
                      <input
                        id="molde-link"
                        type="url"
                        placeholder="https://hotmart.com/... ou https://pay.hotmart.com/..."
                        value={formData.buyUrl}
                        onChange={(e) =>
                          setFormData({ ...formData, buyUrl: e.target.value })
                        }
                        required
                      />
                    </S.FormGroup>
                  )}
                </S.FormRow>

                {formData.checkoutType === "stripe" && (
                  <>
                    <S.FormRow>
                      <S.FormGroup>
                        <label className="checkRow" htmlFor="molde-promo-enabled">
                          <input
                            id="molde-promo-enabled"
                            type="checkbox"
                            checked={Boolean(formData.promoEnabled)}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                promoEnabled: e.target.checked,
                              })
                            }
                          />
                          Exibir preço promocional (valor original cortado)
                        </label>
                      </S.FormGroup>
                      {formData.promoEnabled && (
                        <S.FormGroup>
                          <label htmlFor="molde-compare-price">
                            Preço original — “de” (R$)
                          </label>
                          <input
                            id="molde-compare-price"
                            type="number"
                            step="0.01"
                            min="1"
                            placeholder="Ex: 49.90"
                            value={formData.compareAtPrice || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                compareAtPrice: e.target.value,
                              })
                            }
                          />
                        </S.FormGroup>
                      )}
                    </S.FormRow>
                    {formData.promoEnabled && formData.hasVariations && (
                      <p
                        style={{
                          margin: "-0.35rem 0 0.75rem",
                          fontSize: "0.76rem",
                          color: "#6b6155",
                          lineHeight: 1.45,
                        }}
                      >
                        Com variações ativas, marque o promocional em{" "}
                        <strong>cada variação</strong> (grade e tamanhos têm
                        “de” diferentes). O bloco acima vale só para produto sem
                        variação.
                      </p>
                    )}
                    <S.FormRow>
                      <S.FormGroup>
                        <label className="checkRow" htmlFor="molde-badge-lancamento">
                          <input
                            id="molde-badge-lancamento"
                            type="checkbox"
                            checked={Boolean(formData.badgeLancamento)}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                badgeLancamento: e.target.checked,
                              })
                            }
                          />
                          Label &quot;Lançamento&quot; na vitrine
                        </label>
                      </S.FormGroup>
                      <S.FormGroup>
                        <label className="checkRow" htmlFor="molde-badge-promocao">
                          <input
                            id="molde-badge-promocao"
                            type="checkbox"
                            checked={Boolean(formData.badgePromocao)}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                badgePromocao: e.target.checked,
                              })
                            }
                          />
                          Label &quot;Promoção&quot; na vitrine
                        </label>
                      </S.FormGroup>
                    </S.FormRow>
                  </>
                )}

                {formData.checkoutType === "stripe" && !formData.hasVariations && (
                  <S.FormGroup>
                    <label>
                      Arquivos Digitais do Molde (PDF A4, Plotter, Apostila ou ZIP)
                    </label>
                    <FilesListEditor
                      files={formData.files}
                      onChange={(nextFiles) =>
                        setFormData((prev) => ({
                          ...prev,
                          files: nextFiles,
                          pdfFile: nextFiles[0]?.url || "",
                        }))
                      }
                      onToast={showToast}
                    />
                    <span className="hint">
                      Os arquivos ficam protegidos no Cloudflare R2 e só são liberados na Área da Aluna após o pagamento confirmado.
                    </span>
                  </S.FormGroup>
                )}

                {formData.checkoutType === "stripe" && formData.hasVariations && (
                  <div
                    style={{
                      background: "#fdfbf7",
                      border: "1px solid #e6d6bc",
                      borderLeft: "4px solid #c4a46a",
                      borderRadius: "6px",
                      padding: "0.75rem 1rem",
                      fontSize: "0.84rem",
                      color: "#5c4928",
                      lineHeight: 1.45,
                    }}
                  >
                    <strong>📄 Arquivos individuais por variação ativados:</strong>{" "}
                    envie os arquivos (PDF A4, Plotter, Apostila ou ZIP) de cada
                    variação na seção <strong>Variações do Produto</strong>{" "}
                    abaixo. A aluna receberá exatamente os arquivos da opção que
                    comprar.
                  </div>
                )}

                {/* 3. IMAGEM DO PRODUTO */}
                <S.FormGroup>
                  <label>
                    Imagem do Molde <span className="req">*</span>
                  </label>
                  <S.ImageUploadBox>
                    <div className="tabsRow">
                      <button
                        type="button"
                        className={imageTab === "upload" ? "active" : ""}
                        onClick={() => setImageTab("upload")}
                      >
                        📁 Enviar do Computador
                      </button>
                      <button
                        type="button"
                        className={imageTab === "url" ? "active" : ""}
                        onClick={() => setImageTab("url")}
                      >
                        🔗 Link / URL Externa
                      </button>
                      <button
                        type="button"
                        className={imageTab === "preset" ? "active" : ""}
                        onClick={() => setImageTab("preset")}
                      >
                        🖼️ Imagens do Ateliê
                      </button>
                    </div>

                    {imageTab === "upload" && (
                      <div
                        className="dropZone"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <div className="icon">☁️</div>
                        <p>
                          {uploadingImage
                            ? "Enviando imagem..."
                            : "Clique aqui para selecionar uma foto (JPG, PNG, WEBP)"}
                        </p>
                        <small>Dimensão ideal recomendada: 500 x 500 px ou formato quadrado</small>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                        />
                      </div>
                    )}

                    {imageTab === "url" && (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        <input
                          type="url"
                          placeholder="Cole a URL da imagem (https://...)"
                          value={formData.image}
                          onChange={(e) =>
                            setFormData({ ...formData, image: e.target.value })
                          }
                        />
                      </div>
                    )}

                    {imageTab === "preset" && (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
                          gap: "0.5rem",
                        }}
                      >
                        {PRESET_IMAGES.map((p) => (
                          <button
                            key={p.path}
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, image: p.path })
                            }
                            style={{
                              padding: "0.45rem",
                              background:
                                formData.image === p.path ? "#fdf2f2" : "#ffffff",
                              border:
                                formData.image === p.path
                                  ? "2px solid #8f1a20"
                                  : "1px solid #dcd3c7",
                              borderRadius: "6px",
                              fontSize: "0.76rem",
                              fontWeight: "600",
                              cursor: "pointer",
                              textAlign: "center",
                            }}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {formData.image && (
                      <div className="previewArea">
                        <div className="imgThumb">
                          <Image
                            src={formData.image}
                            alt="Preview"
                            width={70}
                            height={70}
                            unoptimized={
                              typeof formData.image === "string" &&
                              (formData.image.startsWith("http") ||
                                formData.image.startsWith("data:"))
                            }
                          />
                        </div>
                        <div className="infoCol">
                          <div className="urlText">
                            {formData.image.length > 50
                              ? formData.image.substring(0, 50) + "..."
                              : formData.image}
                          </div>
                          <button
                            type="button"
                            className="btnRemove"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                image: "/images/bio/molde_blusa_simples.webp",
                              })
                            }
                          >
                            Restaurar padrão
                          </button>
                        </div>
                      </div>
                    )}
                  </S.ImageUploadBox>
                </S.FormGroup>

                {/* 3.1 GALERIA EXTRA & DESENHO TÉCNICO (PÁGINA INDIVIDUAL) */}
                <div
                  style={{
                    background: "#faf8f5",
                    border: "1px solid #e7ded4",
                    borderRadius: "8px",
                    padding: "1rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.9rem",
                  }}
                >
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#1a1715" }}>
                    🖼️ Fotos Extras da Galeria & Desenho Técnico (Opcional)
                  </div>

                  <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
                    <label
                      style={{
                        padding: "0.55rem 0.9rem",
                        background: "#ffffff",
                        border: "1px solid #c4a46a",
                        color: "#7a5d2e",
                        borderRadius: "6px",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        cursor: uploadingExtraImage ? "not-allowed" : "pointer",
                      }}
                    >
                      {uploadingExtraImage
                        ? "Enviando foto..."
                        : "+ Adicionar Foto na Galeria"}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingExtraImage}
                        style={{ display: "none" }}
                        onChange={handleExtraImageUpload}
                      />
                    </label>

                    <label
                      style={{
                        padding: "0.55rem 0.9rem",
                        background: formData.technicalDrawing ? "#f0fdf4" : "#ffffff",
                        border: formData.technicalDrawing
                          ? "1px solid #86efac"
                          : "1px solid #c4a46a",
                        color: formData.technicalDrawing ? "#166534" : "#7a5d2e",
                        borderRadius: "6px",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        cursor: uploadingTechDrawing ? "not-allowed" : "pointer",
                      }}
                    >
                      {uploadingTechDrawing
                        ? "Enviando desenho..."
                        : formData.technicalDrawing
                        ? "✅ Trocar Desenho Técnico"
                        : "📐 Subir Desenho Técnico"}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingTechDrawing}
                        style={{ display: "none" }}
                        onChange={handleTechDrawingUpload}
                      />
                    </label>

                    {formData.technicalDrawing && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            technicalDrawing: "",
                          }))
                        }
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "#9e3d36",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Remover desenho técnico
                      </button>
                    )}
                  </div>

                  {Array.isArray(formData.gallery) && formData.gallery.length > 0 && (
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      {formData.gallery.map((gUrl, gIdx) => (
                        <div
                          key={`${gUrl}-${gIdx}`}
                          style={{
                            position: "relative",
                            width: "58px",
                            height: "58px",
                            borderRadius: "6px",
                            overflow: "hidden",
                            border: "1px solid #d9cfc2",
                          }}
                        >
                          <img
                            src={gUrl}
                            alt={`Galeria ${gIdx + 1}`}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                gallery: prev.gallery.filter((_, i) => i !== gIdx),
                              }))
                            }
                            style={{
                              position: "absolute",
                              top: "2px",
                              right: "2px",
                              width: "18px",
                              height: "18px",
                              borderRadius: "50%",
                              border: "none",
                              background: "rgba(0,0,0,0.7)",
                              color: "#ffffff",
                              fontSize: "0.65rem",
                              cursor: "pointer",
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3.2 FICHA TÉCNICA DO MOLDE (ESTILO BOUTIQUE) */}
                <div
                  style={{
                    background: "#faf8f5",
                    border: "1px solid #e7ded4",
                    borderRadius: "8px",
                    padding: "1rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.85rem",
                  }}
                >
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#1a1715" }}>
                    📋 Ficha Técnica (Exibida na Página Individual do Molde)
                  </div>

                  <S.FormRow>
                    <S.FormGroup>
                      <label htmlFor="molde-difficulty">Nível de Dificuldade</label>
                      <select
                        id="molde-difficulty"
                        value={formData.difficulty || "Intermediário"}
                        onChange={(e) =>
                          setFormData({ ...formData, difficulty: e.target.value })
                        }
                      >
                        <option value="Iniciante">Iniciante</option>
                        <option value="Intermediário">Intermediário</option>
                        <option value="Avançado">Avançado / Alfaiataria</option>
                      </select>
                    </S.FormGroup>

                    <S.FormGroup>
                      <label htmlFor="molde-fabrics">Tecidos Recomendados</label>
                      <input
                        id="molde-fabrics"
                        type="text"
                        placeholder="Ex: Linho, crepe, tricoline, viscose (120–200 g/m²)"
                        value={formData.recommendedFabrics || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            recommendedFabrics: e.target.value,
                          })
                        }
                      />
                    </S.FormGroup>
                  </S.FormRow>

                  <S.FormRow>
                    <S.FormGroup>
                      <label htmlFor="molde-consumption">Consumo de Tecido</label>
                      <textarea
                        id="molde-consumption"
                        rows={2}
                        placeholder="Ex: Tam 38–42: 1,60 m · Tam 44–48: 1,90 m · Tam 50–54: 2,20 m (largura 1,40 m)"
                        value={formData.fabricConsumption || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            fabricConsumption: e.target.value,
                          })
                        }
                      />
                    </S.FormGroup>

                    <S.FormGroup>
                      <label htmlFor="molde-ease">Folgas de Vestibilidade</label>
                      <textarea
                        id="molde-ease"
                        rows={2}
                        placeholder="Ex: Busto +8 cm · Cintura +10 cm · Quadril +8 cm (modelagem levemente solta)"
                        value={formData.easeNotes || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, easeNotes: e.target.value })
                        }
                      />
                    </S.FormGroup>
                  </S.FormRow>
                </div>

                {/* 4. SEÇÃO DE VARIAÇÕES (SE FOR DO MESMO PRODUTO) */}
                <S.VariationsContainer>
                  <div className="toggleRow">
                    <div className="toggleText">
                      <strong>Variações do Produto (Mesmo Molde)</strong>
                      <span>
                        Ative se você vende tamanhos ou opções separados (ex: 38,
                        40, 42) — cada variação terá seu próprio PDF (Stripe) ou
                        link próprio (Hotmart).
                      </span>
                    </div>

                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={formData.hasVariations}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData((prev) => ({
                            ...prev,
                            hasVariations: checked,
                            variations:
                              checked && prev.variations.length === 0
                                ? [
                                    {
                                      id: `var-${Date.now()}-1`,
                                      name: "Tamanho 38",
                                      sizes: "Tamanho 38",
                                      selectedOptions: {},
                                      buyUrl: prev.buyUrl || "",
                                      pdfFile: "",
                                      files: [
                                        { id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" },
                                      ],
                                      price: prev.price || "",
                                      badge: "",
                                    },
                                    {
                                      id: `var-${Date.now()}-2`,
                                      name: "Tamanho 40",
                                      sizes: "Tamanho 40",
                                      selectedOptions: {},
                                      buyUrl: prev.buyUrl || "",
                                      pdfFile: "",
                                      files: [
                                        { id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" },
                                      ],
                                      price: prev.price || "",
                                      badge: "",
                                    },
                                  ]
                                : prev.variations,
                          }));
                        }}
                      />
                      <span className="slider" />
                    </label>
                  </div>

                  {formData.hasVariations && (
                    <>
                      {/* CONSTRUTOR DE PERSONALIZAÇÃO LIVRE (GRUPOS DE OPÇÕES) */}
                      <div
                        style={{
                          background: "#ffffff",
                          border: "1px dashed #c4a46a",
                          borderRadius: "8px",
                          padding: "0.95rem 1rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.7rem",
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: "0.86rem", color: "#7a5d2e", display: "block" }}>
                            ✨ Personalização Livre (Grupos de Opções — ex: Tamanho + Altura)
                          </strong>
                          <span style={{ fontSize: "0.78rem", color: "#6b6155" }}>
                            Crie quantos grupos quiser (ex: <em>Tamanho</em>, <em>Estatura / Altura</em>, <em>Versão</em>) e clique em <strong>Gerar Combinações</strong> para criar automaticamente todas as variações abaixo.
                          </span>
                        </div>

                        {(formData.optionGroups || []).map((grp, gIdx) => (
                          <div
                            key={grp.id || gIdx}
                            style={{
                              display: "grid",
                              gridTemplateColumns: "0.8fr 1.6fr auto",
                              gap: "0.5rem",
                              alignItems: "center",
                            }}
                          >
                            <input
                              type="text"
                              placeholder="Nome (ex: Tamanho)"
                              value={grp.name || ""}
                              onChange={(e) =>
                                handleUpdateOptionGroup(gIdx, "name", e.target.value)
                              }
                              style={{ padding: "0.55rem 0.7rem", fontSize: "0.84rem" }}
                            />
                            <input
                              type="text"
                              placeholder="Opções separadas por vírgula (ex: 38, 40, 42, Grade Completa)"
                              value={grp.valuesText || ""}
                              onChange={(e) =>
                                handleUpdateOptionGroup(gIdx, "valuesText", e.target.value)
                              }
                              style={{ padding: "0.55rem 0.7rem", fontSize: "0.84rem" }}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveOptionGroup(gIdx)}
                              title="Remover grupo"
                              style={{
                                background: "transparent",
                                border: "1px solid #e7d4cf",
                                color: "#9e3d36",
                                borderRadius: "5px",
                                width: "32px",
                                height: "32px",
                                cursor: "pointer",
                                fontWeight: 700,
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        ))}

                        <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            onClick={handleAddOptionGroup}
                            style={{
                              padding: "0.5rem 0.85rem",
                              background: "#faf8f5",
                              border: "1px solid #c4a46a",
                              color: "#7a5d2e",
                              borderRadius: "6px",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            + Criar Grupo de Opção
                          </button>

                          {(formData.optionGroups || []).length > 0 && (
                            <button
                              type="button"
                              onClick={handleGenerateCombinations}
                              style={{
                                padding: "0.5rem 0.95rem",
                                background: "#8f1a20",
                                border: "none",
                                color: "#ffffff",
                                borderRadius: "6px",
                                fontSize: "0.8rem",
                                fontWeight: 700,
                                cursor: "pointer",
                              }}
                            >
                              ⚡ Gerar Combinações Automaticamente
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={handleApplyGradeSizePreset}
                            style={{
                              padding: "0.5rem 0.95rem",
                              background: "#1a1715",
                              border: "none",
                              color: "#ffffff",
                              borderRadius: "6px",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            📐 Grade + numeração (36–54)
                          </button>
                          <button
                            type="button"
                            onClick={handleApplyLetterGradePreset}
                            style={{
                              padding: "0.5rem 0.95rem",
                              background: "#5c5349",
                              border: "none",
                              color: "#ffffff",
                              borderRadius: "6px",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            📐 Grade + letras (PP–GG)
                          </button>
                        </div>
                        <p style={{ margin: 0, fontSize: "0.76rem", color: "#6b6155" }}>
                          O botão preto cria o layout de loja (como Comunidade Inaá): cliente
                          escolhe <strong>grade inteira</strong> ou <strong>um tamanho</strong>, cada
                          um com PDF próprio na Stripe.
                        </p>
                      </div>

                      <div className="varList">
                        {formData.variations.map((v, vIdx) => (
                          <div key={v.id || vIdx} className="varItem">
                            <div className="varItemHeader">
                              <span>Variação #{vIdx + 1}</span>
                              <button
                                type="button"
                                className="btnRemoveVar"
                                onClick={() => handleRemoveVariation(vIdx)}
                              >
                                Remover ✕
                              </button>
                            </div>

                            <div className="varFields">
                              <S.FormGroup>
                                <label>
                                  Nome / Rótulo da Opção{" "}
                                  <span className="req">*</span>
                                </label>
                                <input
                                  type="text"
                                  placeholder="Ex: Tamanho 38 ou Grade Completa"
                                  value={v.name}
                                  onChange={(e) =>
                                    handleUpdateVariation(
                                      vIdx,
                                      "name",
                                      e.target.value
                                    )
                                  }
                                  required
                                />
                              </S.FormGroup>

                              <S.FormGroup>
                                <label>Tamanho Correspondente</label>
                                <input
                                  type="text"
                                  placeholder="Ex: 38 ou 38 ao 54"
                                  value={v.sizes}
                                  onChange={(e) =>
                                    handleUpdateVariation(
                                      vIdx,
                                      "sizes",
                                      e.target.value
                                    )
                                  }
                                />
                              </S.FormGroup>
                            </div>

                            {formData.checkoutType === "stripe" ? (
                              <div className="varFieldFull">
                                <S.FormGroup>
                                  <label>
                                    Arquivos Digitais desta Variação (PDF A4, Plotter, Apostila ou ZIP){" "}
                                    <span className="req">*</span>
                                  </label>
                                  <FilesListEditor
                                    compact
                                    files={v.files}
                                    onChange={(nextFiles) => {
                                      setFormData((prev) => {
                                        const list = [...prev.variations];
                                        list[vIdx] = {
                                          ...list[vIdx],
                                          files: nextFiles,
                                          pdfFile:
                                            nextFiles[0]?.url || "",
                                        };
                                        return { ...prev, variations: list };
                                      });
                                    }}
                                    onToast={showToast}
                                  />
                                </S.FormGroup>
                              </div>
                            ) : (
                              <div className="varFieldFull">
                                <S.FormGroup>
                                  <label>
                                    Link de Compra Desta Variação{" "}
                                    <span className="req">*</span>
                                  </label>
                                  <input
                                    type="url"
                                    placeholder="https://hotmart.com/... (link específico desta opção)"
                                    value={v.buyUrl}
                                    onChange={(e) =>
                                      handleUpdateVariation(
                                        vIdx,
                                        "buyUrl",
                                        e.target.value
                                      )
                                    }
                                    required
                                  />
                                </S.FormGroup>
                              </div>
                            )}

                            <div className="varFields">
                              <S.FormGroup>
                                <label>
                                  {formData.checkoutType === "stripe"
                                    ? "Preço desta Variação (R$)"
                                    : "Preço ou Nota (Opcional)"}
                                </label>
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  placeholder={
                                    formData.checkoutType === "stripe"
                                      ? "Ex: 29.90 (vazio = preço principal)"
                                      : "Ex: R$ 37,00 ou PDF A4"
                                  }
                                  value={v.price}
                                  onChange={(e) =>
                                    handleUpdateVariation(
                                      vIdx,
                                      "price",
                                      e.target.value
                                    )
                                  }
                                />
                              </S.FormGroup>

                              <S.FormGroup>
                                <label>Destaque / Badge (Opcional)</label>
                                <input
                                  type="text"
                                  placeholder="Ex: Mais Vendido ou Recomendado"
                                  value={v.badge}
                                  onChange={(e) =>
                                    handleUpdateVariation(
                                      vIdx,
                                      "badge",
                                      e.target.value
                                    )
                                  }
                                />
                              </S.FormGroup>
                            </div>

                            {formData.checkoutType === "stripe" && (
                              <div
                                className="varFields"
                                style={{ marginTop: "0.15rem" }}
                              >
                                <S.FormGroup>
                                  <label className="checkRow">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(v.promoEnabled)}
                                      onChange={(e) =>
                                        handleUpdateVariation(
                                          vIdx,
                                          "promoEnabled",
                                          e.target.checked
                                        )
                                      }
                                    />
                                    Preço promocional nesta opção
                                  </label>
                                </S.FormGroup>
                                {v.promoEnabled && (
                                  <S.FormGroup>
                                    <label>Preço original — “de” (R$)</label>
                                    <input
                                      type="number"
                                      step="0.01"
                                      min="1"
                                      placeholder="Ex: grade 159,90 · avulso 49,90"
                                      value={v.compareAtPrice || ""}
                                      onChange={(e) =>
                                        handleUpdateVariation(
                                          vIdx,
                                          "compareAtPrice",
                                          e.target.value
                                        )
                                      }
                                    />
                                  </S.FormGroup>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="btnAddVar"
                        onClick={handleAddVariation}
                      >
                        + Adicionar Outra Variação
                      </button>
                    </>
                  )}
                </S.VariationsContainer>

                {/* 5. DESCRIÇÃO E DESTAQUES */}
                <S.FormGroup>
                  <label htmlFor="molde-desc">Descrição do Molde</label>
                  <textarea
                    id="molde-desc"
                    placeholder="Descreva a modelagem, caimento, tecidos recomendados..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </S.FormGroup>

                <S.FormGroup>
                  <label>Destaques / Benefícios (Bullets na vitrine)</label>
                  <S.FeaturesBuilder>
                    {formData.features.map((feat, fIdx) => (
                      <div key={fIdx} className="featureItem">
                        <input
                          type="text"
                          placeholder="Ex: Margens de costura inclusas no molde"
                          value={feat}
                          onChange={(e) =>
                            handleUpdateFeature(fIdx, e.target.value)
                          }
                        />
                        <button
                          type="button"
                          className="btnRemoveFeat"
                          onClick={() => handleRemoveFeature(fIdx)}
                          title="Remover destaque"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="btnAddFeat"
                      onClick={handleAddFeature}
                    >
                      + Adicionar outro destaque
                    </button>
                  </S.FeaturesBuilder>
                </S.FormGroup>
              </S.ModalBody>

              <S.ModalFooter>
                <button
                  type="button"
                  className="btnCancel"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btnSave"
                  disabled={saving}
                >
                  {saving ? "Salvando..." : "Salvar Molde"}
                </button>
              </S.ModalFooter>
          </S.ModalDialog>
        </S.ModalBackdrop>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <S.ToastBanner className={toast.type}>
          <span>{toast.type === "success" ? "✓" : "⚠️"}</span>
          <span>{toast.message}</span>
        </S.ToastBanner>
      )}
    </S.AdminPage>
  );
}

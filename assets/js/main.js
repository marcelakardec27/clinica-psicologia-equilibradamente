(function () {
  "use strict";

  var site = window.SITE || {};
  var root = document.body.getAttribute("data-root") || "";
  var consentKey = "equilibra-cookies";

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $all(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }

  function digits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function consent() {
    try {
      return localStorage.getItem(consentKey) || "";
    } catch (error) {
      return "";
    }
  }

  function setConsent(value) {
    try {
      localStorage.setItem(consentKey, value);
    } catch (error) {}
    var bar = $(".cookie-bar");
    if (bar) bar.remove();
    mountEmbeds();
  }

  var icones = {
    whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 13.87c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.12.1-1.81-.11-.42-.13-.95-.3-1.64-.59-2.88-1.24-4.76-4.14-4.9-4.33-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.27.64-.39 1.02-.39.12 0 .23 0 .33.01.3.01.45.03.65.5.24.58.82 2 .89 2.15.07.14.12.32.02.51-.09.19-.14.31-.28.48-.14.17-.29.37-.42.5-.14.13-.28.28-.12.54.16.26.71 1.16 1.52 1.88 1.05.93 1.93 1.22 2.2 1.36.27.14.43.12.59-.07.16-.19.68-.79.86-1.06.18-.27.36-.22.6-.13.24.09 1.54.73 1.8.86.27.13.44.2.51.31.06.11.06.64-.18 1.32z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor"/></svg>'
  };

  function disableLink(el) {
    el.removeAttribute("href");
    el.setAttribute("aria-disabled", "true");
    el.classList.add("is-disabled");
  }

  function ligarComIcone(el, tipo, rotulo, href) {
    var texto = document.createElement("span");
    texto.textContent = rotulo;
    el.classList.add("com-icone");
    el.classList.remove("is-disabled");
    el.removeAttribute("aria-disabled");
    el.href = href;
    el.target = "_blank";
    el.rel = "noopener noreferrer";
    el.innerHTML = icones[tipo];
    el.appendChild(texto);
  }

  function applyFills() {
    $all("[data-fill]").forEach(function (el) {
      var key = el.getAttribute("data-fill");

      if (key === "email") {
        if (site.email) {
          el.textContent = site.email;
          if (el.tagName === "A") el.href = "mailto:" + site.email;
        } else {
          el.textContent = "E-mail a indicar";
          if (el.tagName === "A") disableLink(el);
        }
      }

      if (key === "whatsapp") {
        var numero = digits(site.whatsapp);
        if (numero) {
          var destino = "https://wa.me/" + numero;
          if (site.whatsappTexto) destino += "?text=" + encodeURIComponent(site.whatsappTexto);
          var rotuloWa = el.getAttribute("data-rotulo") || site.whatsappRotulo || "WhatsApp";
          ligarComIcone(el, "whatsapp", rotuloWa, destino);
        } else {
          el.textContent = "WhatsApp a confirmar";
          disableLink(el);
        }
      }

      if (key === "endereco" || key === "morada") {
        el.textContent = site.endereco || site.morada || "Endereço completo a confirmar";
      }

      if (key === "instagram" || key === "tiktok" || key === "linkedin") {
        var href = site.redes && site.redes[key];
        if (href && key === "instagram") {
          ligarComIcone(el, "instagram", el.getAttribute("data-rotulo") || (site.redes && site.redes.instagramRotulo) || "@milenakardecpsi", href);
        } else if (href) {
          el.href = href;
          el.target = "_blank";
          el.rel = "noopener noreferrer";
        } else {
          disableLink(el);
        }
      }
    });
  }

  function emptyPanel(title, text) {
    var wrap = document.createElement("div");
    wrap.className = "painel-vazio";
    var heading = document.createElement("h3");
    heading.textContent = title;
    var paragraph = document.createElement("p");
    paragraph.textContent = text;
    wrap.appendChild(heading);
    wrap.appendChild(paragraph);
    return wrap;
  }

  function frame(src, title) {
    var iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.title = title;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer";
    return iframe;
  }

  function mountEmbeds() {
    var agenda = $("[data-fill='calendar']");
    if (agenda) {
      agenda.textContent = "";
      if (site.calendarEmbed && consent() === "all") {
        agenda.appendChild(frame(site.calendarEmbed, "Agenda da clínica"));
      } else if (site.calendarEmbed) {
        agenda.appendChild(emptyPanel(
          "Agenda protegida",
          "O calendário é um conteúdo do Google. Aceite os cookies opcionais para vê-lo aqui, ou solicite o horário pelo formulário."
        ));
      } else {
        var painel = emptyPanel(
          "Horários sob aprovação",
          "A solicitação sai pelo formulário, por e-mail ou WhatsApp. A sessão só fica marcada quando a psicóloga aceitar o horário na agenda da clínica."
        );
        var gestao = document.createElement("a");
        gestao.href = site.sintropiaUrl || "https://sintropia.me/sistema";
        gestao.target = "_blank";
        gestao.rel = "noopener noreferrer";
        gestao.textContent = "Área da profissional";
        painel.appendChild(gestao);
        agenda.appendChild(painel);
      }
    }

    var mapa = $("[data-fill='mapa']");
    if (mapa) {
      mapa.textContent = "";
      if (site.mapaEmbed && consent() === "all") {
        mapa.appendChild(frame(site.mapaEmbed, "Mapa do consultório"));
      } else if (site.mapaEmbed) {
        mapa.appendChild(emptyPanel(
          "Mapa protegido",
          "O mapa é um conteúdo do Google. Aceite os cookies opcionais para vê-lo, ou use o endereço em texto."
        ));
      } else {
        mapa.appendChild(emptyPanel(
          "Mapa em preparação",
          "O mapa entra aqui quando o endereço completo da clínica, em Luziânia-GO, estiver confirmado."
        ));
      }
    }
  }

  function mountMenu() {
    var button = $(".nav-toggle");
    var nav = $(".nav-principal");
    if (!button || !nav) return;
    button.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        button.setAttribute("aria-expanded", "false");
      }
    });
  }

  function mountFaq() {
    $all(".faq-item").forEach(function (item) {
      var button = item.querySelector("button");
      var panel = item.querySelector(".faq-painel");
      if (!button || !panel) return;
      button.addEventListener("click", function () {
        var open = item.classList.toggle("is-open");
        button.setAttribute("aria-expanded", open ? "true" : "false");
        panel.hidden = !open;
      });
    });
  }

  function hojeIso() {
    var agora = new Date();
    var mes = String(agora.getMonth() + 1).padStart(2, "0");
    var dia = String(agora.getDate()).padStart(2, "0");
    return agora.getFullYear() + "-" + mes + "-" + dia;
  }

  function avisoJaVisto(chave) {
    try {
      return sessionStorage.getItem(chave) === "1";
    } catch (error) {
      return false;
    }
  }

  function marcarAvisoVisto(chave) {
    try {
      sessionStorage.setItem(chave, "1");
    } catch (error) {}
  }

  function mountAvisoEntrada(depois) {
    var aviso = site.avisoEntrada || {};
    var chave = aviso.chave || "equilibra-aviso-entrada";
    var hoje = hojeIso();
    var noPeriodo = (!aviso.de || hoje >= aviso.de) && (!aviso.ate || hoje <= aviso.ate);

    function seguir() {
      if (typeof depois === "function") depois();
    }

    var naHome = document.body.getAttribute("data-aviso-entrada") === "home";

    if (!naHome || !aviso.ativo || !aviso.imagem || !noPeriodo || avisoJaVisto(chave)) {
      seguir();
      return;
    }

    var fundo = document.createElement("div");
    fundo.className = "aviso-entrada";
    fundo.setAttribute("role", "dialog");
    fundo.setAttribute("aria-modal", "true");
    fundo.setAttribute("aria-labelledby", "aviso-entrada-titulo");

    var caixa = document.createElement("div");
    caixa.className = "aviso-entrada-caixa";

    var titulo = document.createElement("h2");
    titulo.id = "aviso-entrada-titulo";
    titulo.className = "aviso-entrada-titulo";
    titulo.textContent = "Mensagem de Natal";

    var imagem = document.createElement("img");
    imagem.src = root + aviso.imagem;
    imagem.alt = aviso.alt || "Mensagem de Natal da Equilibradamente.";

    var fechar = document.createElement("button");
    fechar.type = "button";
    fechar.className = "aviso-entrada-fechar";
    fechar.setAttribute("aria-label", "Fechar mensagem de Natal");
    fechar.textContent = "×";

    function encerrar(guardar) {
      if (guardar !== false) marcarAvisoVisto(chave);
      if (fundo.parentNode) fundo.remove();
      document.body.classList.remove("aviso-aberto");
      document.removeEventListener("keydown", aoTeclar);
      seguir();
    }

    function aoTeclar(event) {
      if (event.key === "Escape") {
        encerrar();
        return;
      }
      if (event.key !== "Tab") return;
      event.preventDefault();
      fechar.focus({ preventScroll: true });
    }

    imagem.addEventListener("error", function () { encerrar(false); });
    fechar.addEventListener("click", encerrar);
    fundo.addEventListener("click", function (event) {
      if (event.target === fundo) encerrar();
    });
    document.addEventListener("keydown", aoTeclar);

    caixa.appendChild(titulo);
    caixa.appendChild(imagem);
    caixa.appendChild(fechar);
    fundo.appendChild(caixa);
    document.body.appendChild(fundo);
    document.body.classList.add("aviso-aberto");
    fechar.focus({ preventScroll: true });
  }

  function mountCookies() {
    if (consent()) return;
    var bar = document.createElement("div");
    bar.className = "cookie-bar";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "Cookies");
    bar.innerHTML =
      "<p>Sua privacidade é importante. Usamos apenas o necessário para o site funcionar. Mapa e agenda do Google só carregam se você autorizar.</p>" +
      "<div class=\"cookie-acoes\">" +
      "<a href=\"" + root + "legal/cookies.html\">Política de cookies</a>" +
      "<button type=\"button\" data-consent=\"essential\">Somente essenciais</button>" +
      "<button type=\"button\" class=\"botao botao-primario\" data-consent=\"all\">Aceitar todos</button>" +
      "</div>";
    var header = $(".site-header");
    if (header) header.insertAdjacentElement("afterend", bar);
    else document.body.appendChild(bar);
    bar.addEventListener("click", function (event) {
      var target = event.target.closest("[data-consent]");
      if (!target) return;
      setConsent(target.getAttribute("data-consent"));
    });
  }

  function valueOf(form, name) {
    var field = form.elements[name];
    return field ? String(field.value || "").trim() : "";
  }

  function mensagensAgenda(form) {
    var nome = valueOf(form, "nome");
    var inicio = valueOf(form, "horario");
    var duracao = Number(site.duracaoMinutos) || 50;
    var quando = fimLegivel(inicio, 0);
    var fim = fimLegivel(inicio, duracao);
    var modalidade = valueOf(form, "modalidade");
    var recebido = [
      "Olá, " + nome + ".",
      "",
      "Recebemos seu pedido de agendamento na Equilibradamente Clínica de Psicologia.",
      "Horário solicitado: " + quando + " até " + fim + ".",
      "Modalidade: " + modalidade + ".",
      "",
      "Vamos analisar o pedido. A consulta só fica marcada depois do aceite na agenda da clínica."
    ].join("\n");
    return { recebido: recebido };
  }

  function linkConfirmacao(form) {
    var inicio = valueOf(form, "horario");
    var duracao = Number(site.duracaoMinutos) || 50;
    var q = new URLSearchParams({
      gerir: "1",
      nome: valueOf(form, "nome"),
      email: valueOf(form, "email"),
      telefone: valueOf(form, "telefone"),
      modalidade: valueOf(form, "modalidade"),
      inicio: inicio,
      quando: fimLegivel(inicio, 0),
      fim: fimLegivel(inicio, duracao)
    });
    return new URL("agendar.html?" + q.toString(), window.location.href).href;
  }

  function textoSolicitacao(form) {
    var inicio = valueOf(form, "horario");
    var duracao = Number(site.duracaoMinutos) || 50;
    return [
      "Olá, Milena! Quero solicitar um agendamento na Equilibradamente.",
      "Nome: " + valueOf(form, "nome"),
      "Telefone: " + valueOf(form, "telefone"),
      "E-mail: " + valueOf(form, "email"),
      "Para quem: " + (valueOf(form, "paraquem") || "—"),
      "Modalidade: " + valueOf(form, "modalidade"),
      "Horário: " + fimLegivel(inicio, 0) + " até " + fimLegivel(inicio, duracao) + ".",
      "Peço a confirmação deste horário."
    ].join("\n");
  }

  function urlWhatsappPedido(form) {
    var numero = digits(site.whatsapp);
    if (!numero) return "";
    return "https://wa.me/" + numero + "?text=" + encodeURIComponent(textoSolicitacao(form));
  }

  function numeroWhatsapp(valor) {
    var digitos = digits(valor);
    if (!digitos) return "";
    if (digitos.length <= 11) digitos = "55" + digitos;
    return digitos;
  }

  function textoLembrete(nome, quando, fim) {
    var parteInicio = String(quando || "").split(" às ");
    var parteFim = String(fim || "").split(" às ");
    var data = parteInicio[0] || "";
    var horaInicio = parteInicio[1] || "";
    var horaFim = parteFim[1] || "";
    var horario = quando || "";
    if (data && horaInicio && horaFim) horario = data + ", das " + horaInicio + " às " + horaFim;
    return [
      "Olá, " + nome + ". Aqui é a Equilibradamente.",
      "A sua consulta está marcada para " + horario + ".",
      "Pode confirmar a presença?"
    ].join("\n");
  }

  function urlWhatsappPara(numero, texto) {
    var destino = numeroWhatsapp(numero);
    if (!destino || !texto) return "";
    return "https://wa.me/" + destino + "?text=" + encodeURIComponent(texto);
  }

  function enviarEmail(campos) {
    var controle = typeof AbortController === "function" ? new AbortController() : null;
    var limite = setTimeout(function () {
      if (controle) controle.abort();
    }, 20000);
    return fetch("https://formsubmit.co/ajax/" + encodeURIComponent(site.email), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(campos),
      signal: controle ? controle.signal : undefined
    }).then(function (resposta) {
      return resposta.json().then(function (dados) {
        var mensagem = (dados && dados.message) || "";
        var ativacao = /activat/i.test(mensagem);
        if ((!resposta.ok || String(dados.success) === "false") && !ativacao) {
          throw new Error(mensagem || "Não foi possível enviar o e-mail.");
        }
        return dados || {};
      });
    }).then(function (dados) {
      clearTimeout(limite);
      return dados;
    }, function (erro) {
      clearTimeout(limite);
      throw erro;
    });
  }

  function fimLegivel(valor, minutos) {
    var partes = String(valor || "").split("T");
    if (partes.length < 2) return "";
    var data = partes[0].split("-").map(Number);
    var hora = partes[1].split(":").map(Number);
    var base = new Date(Date.UTC(data[0], data[1] - 1, data[2], hora[0], (hora[1] || 0) + minutos));
    function dois(n) { return String(n).padStart(2, "0"); }
    return dois(base.getUTCDate()) + "/" + dois(base.getUTCMonth() + 1) + "/" + base.getUTCFullYear() +
      " às " + dois(base.getUTCHours()) + ":" + dois(base.getUTCMinutes());
  }

  function mountForm() {
    var form = $("#triagem");
    if (!form) return;
    var note = form.querySelector(".form-nota");
    var avisoFim = document.getElementById("fim-sessao");
    var campoHora = form.elements.horario;
    var duracao = Number(site.duracaoMinutos) || 50;

    function atualizarFim() {
      if (!avisoFim) return;
      if (!campoHora || !campoHora.value) {
        avisoFim.textContent = "Duração padrão de " + duracao + " minutos, contados a partir do início da sessão.";
        return;
      }
      avisoFim.textContent = "Horário final: " + fimLegivel(campoHora.value, duracao) + " (" + duracao + " minutos).";
    }

    if (campoHora) campoHora.addEventListener("input", atualizarFim);
    atualizarFim();

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (!site.email) {
        if (note) {
          note.hidden = false;
          note.textContent = "O pedido está preenchido, mas o e-mail da clínica ainda não foi indicado.";
        }
        return;
      }
      var botao = form.querySelector("[type='submit']");
      var textos = mensagensAgenda(form);
      var confirmar = linkConfirmacao(form);
      var whatsapp = urlWhatsappPedido(form);
      var agendaClinica = site.sintropiaUrl || "https://sintropia.me/sistema";
      var popup = mostrarPedido(form, textos, whatsapp);
      if (note) escreverRecado(note, whatsapp);
      if (botao) {
        botao.disabled = true;
        botao.textContent = "Enviando…";
      }
      enviarEmail({
        _subject: "Pedido de agendamento em análise — " + valueOf(form, "nome"),
        _replyto: valueOf(form, "email"),
        _autoresponse: textos.recebido,
        _template: "box",
        _captcha: "false",
        email: valueOf(form, "email"),
        nome: valueOf(form, "nome"),
        telefone: valueOf(form, "telefone"),
        modalidade: valueOf(form, "modalidade"),
        horario: fimLegivel(valueOf(form, "horario"), 0) + " até " + fimLegivel(valueOf(form, "horario"), duracao),
        mensagem_ao_contato: textos.recebido,
        solicitacao: textoSolicitacao(form),
        ver_pedido: confirmar,
        agenda_da_clinica: agendaClinica,
        lembrete_whatsapp: urlWhatsappPara(valueOf(form, "telefone"), textoLembrete(valueOf(form, "nome"), fimLegivel(valueOf(form, "horario"), 0), fimLegivel(valueOf(form, "horario"), duracao))),
        como_gerir: "A pessoa atendida recebe só o aviso de pedido em análise. A mensagem de consulta marcada fica no link lembrete_whatsapp, só neste e-mail da clínica, e só sai se a profissional abrir o link e carregar em enviar depois de lançar a sessão na Sintropia."
      }).then(function (dados) {
        popup.atualizar(dados && dados.message);
      }).catch(function (erro) {
        popup.atualizar((erro && erro.message) || "", true);
      }).then(function () {
        if (botao) {
          botao.disabled = false;
          botao.textContent = "Solicitar agendamento";
        }
      });
    });
  }

  function mountConfirmacao() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("gerir") !== "1" && params.get("confirmar") !== "1") return;
    var caixa = document.getElementById("confirmar-horario");
    var resumo = document.getElementById("confirmar-resumo");
    var botao = document.getElementById("confirmar-envio");
    var nota = document.getElementById("confirmar-nota");
    if (!caixa || !botao) return;
    var nome = params.get("nome") || "";
    var email = params.get("email") || "";
    var quando = params.get("quando") || "";
    var fim = params.get("fim") || "";
    var modalidade = params.get("modalidade") || "";
    var telefone = params.get("telefone") || "";
    var lembrete = document.getElementById("lembrete-whatsapp");
    caixa.hidden = false;
    botao.href = site.sintropiaUrl || "https://sintropia.me/sistema";
    if (lembrete) {
      var destino = urlWhatsappPara(telefone, textoLembrete(nome, quando, fim));
      if (destino) {
        lembrete.href = destino;
        lembrete.hidden = false;
      }
    }
    if (resumo) {
      resumo.textContent = nome + " · " + email + " · " + quando + " até " + fim + " · " + modalidade;
    }
    if (nota) {
      nota.hidden = false;
      nota.textContent = "Marque a sessão na Sintropia. O lembrete pelo WhatsApp abre a mensagem pronta para a pessoa atendida; falta carregar em enviar.";
    }
    caixa.scrollIntoView({ block: "start" });
  }

  function escreverRecado(note, whatsapp) {
    note.hidden = false;
    note.textContent = "";
    var sucesso = document.createElement("p");
    sucesso.textContent = "Pedido enviado. A sessão só fica marcada quando for lançada na Sintropia.";
    note.appendChild(sucesso);
    if (!whatsapp) return;
    var link = document.createElement("a");
    link.href = whatsapp;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Enviar a mesma solicitação pelo WhatsApp";
    note.appendChild(link);
  }

  function mostrarPedido(form, textos, whatsapp) {
    var aberto = document.querySelector(".pedido-popup");
    if (aberto) aberto.remove();
    var fundo = document.createElement("div");
    fundo.className = "pedido-popup";
    fundo.setAttribute("role", "dialog");
    fundo.setAttribute("aria-modal", "true");
    fundo.setAttribute("aria-labelledby", "pedido-titulo");
    var caixa = document.createElement("div");
    caixa.className = "pedido-caixa";
    var titulo = document.createElement("h2");
    titulo.id = "pedido-titulo";
    titulo.textContent = "Solicitação enviada";
    var texto = document.createElement("p");
    texto.textContent = "O formulário envia o pedido. A marcação da sessão é feita na Sintropia, a agenda da clínica.";
    var estado = document.createElement("p");
    estado.className = "meta";
    estado.textContent = "Enviando a solicitação para o contato e para a clínica…";
    var tituloEmail = document.createElement("p");
    tituloEmail.textContent = "Mensagem ao contato";
    var email = document.createElement("p");
    email.className = "pedido-email";
    email.textContent = textos.recebido;
    var acoes = document.createElement("div");
    acoes.className = "acoes";
    var fechar = document.createElement("button");
    fechar.type = "button";
    fechar.className = "botao";
    fechar.textContent = "Fechar";
    if (whatsapp) {
      var wa = document.createElement("a");
      wa.className = "botao botao-primario";
      wa.href = whatsapp;
      wa.target = "_blank";
      wa.rel = "noopener noreferrer";
      wa.textContent = "Enviar pelo WhatsApp";
      acoes.appendChild(wa);
    }
    acoes.appendChild(fechar);
    caixa.appendChild(titulo);
    caixa.appendChild(texto);
    caixa.appendChild(estado);
    caixa.appendChild(tituloEmail);
    caixa.appendChild(email);
    caixa.appendChild(acoes);
    fundo.appendChild(caixa);
    document.body.appendChild(fundo);
    fechar.focus({ preventScroll: true });
    caixa.scrollTop = 0;
    function fecharPopup() {
      if (fundo.parentNode) fundo.remove();
    }
    fechar.addEventListener("click", fecharPopup);
    fundo.addEventListener("click", function (event) {
      if (event.target === fundo) fecharPopup();
    });
    document.addEventListener("keydown", function esc(event) {
      if (event.key !== "Escape") return;
      fecharPopup();
      document.removeEventListener("keydown", esc);
    });
    return {
      atualizar: function (aviso, falhou) {
        if (!estado.isConnected) return;
        if (falhou) {
          estado.textContent = "O e-mail não saiu. " + (aviso || "Envie a mesma solicitação pelo WhatsApp.");
          return;
        }
        if (aviso && /activat|confirm your form|needs activation/i.test(aviso)) {
          estado.textContent = "O primeiro envio precisa de uma confirmação. Abra a caixa milena.kardec@gmail.com, ative o formulário e envie o pedido outra vez.";
          return;
        }
        estado.textContent = "O pedido foi enviado para a clínica. A sessão é marcada na Sintropia.";
      }
    };
  }

  var year = $(".ano");
  if (year) year.textContent = String(new Date().getFullYear());

  applyFills();
  mountMenu();
  mountFaq();
  mountAvisoEntrada(mountCookies);
  mountEmbeds();
  mountForm();
  mountConfirmacao();
})();

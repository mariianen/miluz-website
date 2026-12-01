
// ==========================================
// MILUZ INTERACTIVE DEMO
// CONVERSATIONAL INTELLIGENCE SIMULATOR
// Version 1.0.0
// ==========================================

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // DEMONSTRATION SCENARIOS
    // ======================================

    const scenarios = {

        rastreio: {
            message: "Onde está meu pedido?",

            response:
                "Olá! Localizei o pedido fictício DEMO-1024. " +
                "Ele está em trânsito, com previsão demonstrativa " +
                "de entrega em até dois dias úteis. " +
                "Você poderá acompanhar as atualizações pelo canal de compra.",

            intent: "RASTREIO_ENTREGA",
            risk: "BAIXO",
            riskClass: "risk-low",
            decision: "Atendimento automatizado",
            tool: "Consulta simulada de pedido",
            handoff: false,
            protocol: null
        },

        devolucao: {
            message: "Quero devolver meu produto.",

            response:
                "Compreendo! Vou ajudar você com a devolução. " +
                "Neste cenário demonstrativo, o próximo passo seria " +
                "validar as informações do pedido e verificar as " +
                "condições aplicáveis antes de orientar o procedimento.",

            intent: "TROCA_DEVOLUCAO",
            risk: "MODERADO",
            riskClass: "risk-medium",
            decision: "Orientação com validação",
            tool: "Base de conhecimento simulada",
            handoff: false,
            protocol: null
        },

        reembolso: {
            message: "Qual é o status do meu reembolso?",

            response:
                "Entendo sua preocupação! Neste cenário fictício, " +
                "a solicitação de reembolso está em análise. " +
                "A confirmação dependeria da validação das informações " +
                "financeiras e das regras da plataforma de compra. " +
                "Não será realizado nenhum pagamento nesta demonstração.",

            intent: "PAGAMENTO_REEMBOLSO",
            risk: "MODERADO",
            riskClass: "risk-medium",
            decision: "Consulta orientada",
            tool: "Consulta financeira simulada",
            handoff: false,
            protocol: null
        },

        humano: {
            message: "Quero falar com um atendente.",

            response:
                "Claro! Respeito sua preferência pelo atendimento humano. " +
                "Nesta demonstração, sua solicitação seria encaminhada " +
                "à equipe responsável, preservando o contexto da conversa. " +
                "Seu protocolo fictício é MILUZ-DEMO-0001. " +
                "Nenhum atendente real foi acionado.",

            intent: "TRANSBORDO_HUMANO",
            risk: "BAIXO",
            riskClass: "risk-low",
            decision: "Encaminhamento humano",
            tool: "Registro simulado de atendimento",
            handoff: true,
            protocol: "MILUZ-DEMO-0001"
        }

    };

    // ======================================
    // DOM REFERENCES
    // ======================================

    const scenarioButtons = document.querySelectorAll(
        ".scenario-button"
    );

    const chatMessages = document.getElementById(
        "chat-messages"
    );

    const typingIndicator = document.getElementById(
        "typing-indicator"
    );

    const resetButton = document.getElementById(
        "reset-demo"
    );

    const jsonOutput = document.getElementById(
        "json-output"
    );

    const intentValue = document.getElementById("intent-value");
    const riskValue = document.getElementById("risk-value");
    const decisionValue = document.getElementById("decision-value");
    const toolValue = document.getElementById("tool-value");
    const handoffValue = document.getElementById("handoff-value");

    const pipelineSteps = [

        document.getElementById("step-input"),
        document.getElementById("step-intent"),
        document.getElementById("step-risk"),
        document.getElementById("step-action"),
        document.getElementById("step-output")

    ];

    // ======================================
    // APPLICATION STATE
    // ======================================

    let processing = false;
    let executionId = 0;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const welcomeMessage =
        "Olá! Eu sou a Miluz. Seja bem-vindo à nossa " +
        "demonstração interativa.\n\n" +
        "Selecione um dos cenários acima para descobrir " +
        "como funciona o fluxo de atendimento.";

    // ======================================
    // UTILITIES
    // ======================================

    function delay(milliseconds) {

        return new Promise(resolve => {

            setTimeout(
                resolve,
                reducedMotion ? 0 : milliseconds
            );

        });

    }

    function scrollChat() {

        chatMessages.scrollTop =
            chatMessages.scrollHeight;

    }

    function setProcessing(value) {

        processing = value;

        scenarioButtons.forEach(button => {
            button.disabled = value;
        });

        typingIndicator.hidden = !value;

    }

    // ======================================
    // CHAT MESSAGE RENDERING
    // ======================================

    function addMessage(role, content) {

        const message = document.createElement("div");

        message.className =
            role === "user"
                ? "message user-message"
                : "message assistant-message";

        const author = document.createElement("span");

        author.className = "message-author";

        author.textContent =
            role === "user"
                ? "VOCÊ"
                : "MILUZ ASSISTANT";

        message.appendChild(author);

        content.split("\n\n").forEach(paragraph => {

            const text = document.createElement("p");

            text.textContent = paragraph;

            message.appendChild(text);

        });

        chatMessages.appendChild(message);

        scrollChat();

    }

    // ======================================
    // PIPELINE CONTROL
    // ======================================

    function resetPipeline() {

        pipelineSteps.forEach(step => {

            step.classList.remove(
                "active",
                "completed"
            );

        });

    }

    function activateStep(index) {

        pipelineSteps.forEach((step, position) => {

            step.classList.remove(
                "active",
                "completed"
            );

            if (position < index) {

                step.classList.add("completed");

            } else if (position === index) {

                step.classList.add("active");

            }

        });

    }

    function completePipeline() {

        pipelineSteps.forEach(step => {

            step.classList.remove("active");
            step.classList.add("completed");

        });

    }

    // ======================================
    // DECISION ENGINE
    // ======================================

    function resetDecision() {

        intentValue.textContent = "Aguardando cenário";
        riskValue.textContent = "—";
        decisionValue.textContent = "—";
        toolValue.textContent = "—";
        handoffValue.textContent = "—";

        riskValue.className = "";

    }

    function updateRisk(scenario) {

        riskValue.textContent = scenario.risk;

        riskValue.className = scenario.riskClass;

    }

    // ======================================
    // JSON INSPECTOR
    // ======================================

    function renderPayload(scenario, scenarioId) {

        const payload = {

            platform: "Miluz AI",
            version: "1.6.0",

            mode: "simulation",

            scenario: scenarioId,

            status: "completed",

            input: {
                message: scenario.message,
                fictional_data: true
            },

            decision_engine: {

                intent: scenario.intent,

                risk: scenario.risk,

                strategy: scenario.decision,

                tool: scenario.tool,

                tool_execution: "simulated",

                human_handoff: scenario.handoff,

                protocol: scenario.protocol

            },

            architecture: {

                processing: "JavaScript",

                backend_connected: false,

                database_connected: false,

                gemini_connected: false,

                external_requests: false

            },

            governance: {

                real_customer_data: false,

                real_operations: false,

                human_oversight_simulated:
                    scenario.handoff

            },

            output: {
                response: scenario.response
            }

        };

        jsonOutput.textContent = JSON.stringify(
            payload,
            null,
            4
        );

    }

    // ======================================
    // SIMULATED PROCESSING ENGINE
    // ======================================

    async function runScenario(scenarioId) {

        const scenario = scenarios[scenarioId];

        if (!scenario || processing) {
            return;
        }

        const currentExecution = ++executionId;

        resetPipeline();
        resetDecision();

        jsonOutput.textContent = JSON.stringify({

            status: "processing",
            mode: "simulation",
            scenario: scenarioId

        }, null, 4);

        scenarioButtons.forEach(button => {

            button.setAttribute(

                "aria-pressed",

                String(
                    button.dataset.scenario === scenarioId
                )

            );

        });

        setProcessing(true);

        addMessage("user", scenario.message);

        try {

            // STEP 01 - INPUT

            activateStep(0);

            intentValue.textContent =
                "Analisando mensagem...";

            await delay(350);

            if (currentExecution !== executionId) return;

            // STEP 02 - CLASSIFICATION

            activateStep(1);

            intentValue.textContent = scenario.intent;

            await delay(450);

            if (currentExecution !== executionId) return;

            // STEP 03 - RISK ASSESSMENT

            activateStep(2);

            updateRisk(scenario);

            await delay(450);

            if (currentExecution !== executionId) return;

            // STEP 04 - DECISION STRATEGY

            activateStep(3);

            decisionValue.textContent = scenario.decision;

            toolValue.textContent = scenario.tool;

            handoffValue.textContent = scenario.handoff
                ? "Encaminhamento simulado"
                : "Não necessário";

            await delay(500);

            if (currentExecution !== executionId) return;

            // STEP 05 - OUTPUT

            activateStep(4);

            await delay(350);

            if (currentExecution !== executionId) return;

            addMessage(
                "assistant",
                scenario.response
            );

            completePipeline();

            renderPayload(
                scenario,
                scenarioId
            );

        } catch (error) {

            if (currentExecution !== executionId) return;

            console.error(
                "Miluz simulation error:",
                error
            );

            addMessage(
                "assistant",
                "Não foi possível concluir a simulação. " +
                "Por favor, tente novamente."
            );

            jsonOutput.textContent = JSON.stringify({

                status: "error",
                mode: "simulation"

            }, null, 4);

            resetPipeline();
            resetDecision();

        } finally {

            if (currentExecution === executionId) {

                setProcessing(false);

            }

        }

    }

    // ======================================
    // RESET CONVERSATION
    // ======================================

    function resetDemo() {

        executionId++;

        setProcessing(false);

        chatMessages.replaceChildren();

        resetPipeline();
        resetDecision();

        scenarioButtons.forEach(button => {

            button.setAttribute(
                "aria-pressed",
                "false"
            );

        });

        addMessage(
            "assistant",
            welcomeMessage
        );

        jsonOutput.textContent = JSON.stringify({

            status: "aguardando_cenario",

            mode: "simulation"

        }, null, 4);

    }

    // ======================================
    // EVENT LISTENERS
    // ======================================

    scenarioButtons.forEach(button => {

        button.addEventListener("click", () => {

            runScenario(
                button.dataset.scenario
            );

        });

    });

    resetButton.addEventListener(
        "click",
        resetDemo
    );

    // ======================================
    // INITIALIZATION
    // ======================================

    resetDemo();

    console.info("Miluz Interactive Demo v1.0.0");

    console.info("Simulation engine initialized.");

    console.info("Mode: Local JavaScript Simulation");

    console.info("Backend: Disconnected");

    console.info("Gemini: Disconnected");

    console.info("Fictional scenarios only.");

});

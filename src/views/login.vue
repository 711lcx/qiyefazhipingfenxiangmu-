<template>
  <div class="legal-login-page">
    <section class="login-visual" aria-label="“双碳”目标下企业社会责任的法治评价系统介绍">
      <div class="brand-row">
        <img class="brand-emblem" :src="logoUrl" alt="系统标志" />
        <div class="brand-copy">
          <span class="brand-name">“双碳”目标下企业社会责任的法治评价系统</span>
          <span class="brand-subtitle">      企业社会责任法治评价工作台</span>
        </div>
      </div>

      <div class="characters-wrapper">
        <div class="characters-scene">
          <div ref="charPurple" class="character char-purple">
            <div ref="purpleEyes" class="eyes" style="left: 45px; top: 40px; gap: 28px">
              <div ref="purpleEyeL" class="eyeball" style="width: 18px; height: 18px">
                <div ref="purplePupilL" class="pupil" style="width: 7px; height: 7px"></div>
              </div>
              <div ref="purpleEyeR" class="eyeball" style="width: 18px; height: 18px">
                <div ref="purplePupilR" class="pupil" style="width: 7px; height: 7px"></div>
              </div>
            </div>
          </div>

          <div ref="charBlack" class="character char-black">
            <div ref="blackEyes" class="eyes" style="left: 26px; top: 32px; gap: 20px">
              <div ref="blackEyeL" class="eyeball" style="width: 16px; height: 16px">
                <div ref="blackPupilL" class="pupil" style="width: 6px; height: 6px"></div>
              </div>
              <div ref="blackEyeR" class="eyeball" style="width: 16px; height: 16px">
                <div ref="blackPupilR" class="pupil" style="width: 6px; height: 6px"></div>
              </div>
            </div>
          </div>

          <div ref="charOrange" class="character char-orange">
            <div ref="orangeEyes" class="eyes" style="left: 82px; top: 90px; gap: 28px">
              <div ref="orangePupilL" class="bare-pupil"></div>
              <div ref="orangePupilR" class="bare-pupil"></div>
            </div>
            <div
              ref="orangeMouth"
              class="orange-mouth"
              :class="{ visible: isLoginError, 'shake-head': isShaking }"
              style="left: 90px; top: 120px"
            ></div>
          </div>

          <div ref="charYellow" class="character char-yellow">
            <div ref="yellowEyes" class="eyes" style="left: 52px; top: 40px; gap: 20px">
              <div ref="yellowPupilL" class="bare-pupil"></div>
              <div ref="yellowPupilR" class="bare-pupil"></div>
            </div>
            <div
              ref="yellowMouth"
              class="yellow-mouth"
              :class="{ 'shake-head': isShaking }"
              style="left: 40px; top: 88px"
            ></div>
          </div>
        </div>
      </div>

      <div class="visual-footer">
        <div class="visual-footer-copy">
          <span>环境 · 社会 · 治理</span>
          <span>指标评价 / 加权计算 / 报告输出</span>
        </div>
        <span class="visual-year">{{ currentYear }}</span>
      </div>
    </section>

    <main class="login-panel">
      <div v-if="!isRegisterMode" class="form-container">
        <div class="sparkle-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M12 2l1.5 7H10.5L12 2z" fill="#2e3e47" />
            <path d="M12 22l-1.5-7h3L12 22z" fill="#2e3e47" />
            <path d="M2 12l7-1.5v3L2 12z" fill="#2e3e47" />
            <path d="M22 12l-7 1.5v-3L22 12z" fill="#2e3e47" />
          </svg>
        </div>

        <header class="form-header">
          <h1>欢迎回来</h1>
          
        </header>

        <el-form
          ref="loginRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          hide-required-asterisk
        >
          <div class="form-group">
            <label class="field-label" for="username">账号</label>
            <el-form-item prop="username" class="login-field">
              <el-input
                id="username"
                v-model="loginForm.username"
                size="large"
                autocomplete="username"
                placeholder="请输入账号"
                @focus="handleUsernameFocus"
                @blur="handleUsernameBlur"
                @input="handleFormInput"
                @keyup.enter="handleLogin"
              />
            </el-form-item>
          </div>

          <div class="form-group">
            <label class="field-label" for="password">密码</label>
            <div class="password-wrap">
              <el-form-item prop="password" class="login-field">
                <el-input
                  id="password"
                  v-model="loginForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  size="large"
                  autocomplete="current-password"
                  placeholder="请输入密码"
                  @focus="handlePasswordFocus"
                  @blur="handlePasswordBlur"
                  @input="handleFormInput"
                  @keyup.enter="handleLogin"
                />
              </el-form-item>
              <button
                class="toggle-password"
                type="button"
                :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                @mousedown.prevent
                @click="togglePassword"
              >
                <el-icon :size="20"><Hide v-if="showPassword" /><View v-else /></el-icon>
              </button>
            </div>
          </div>

          <div v-if="captchaEnabled" class="form-group">
            <label class="field-label" for="code">验证码</label>
            <div class="captcha-row">
              <el-form-item prop="code" class="login-field captcha-field">
                <el-input
                  id="code"
                  v-model="loginForm.code"
                  size="large"
                  autocomplete="off"
                  placeholder="请输入验证码"
                  @keyup.enter="handleLogin"
                />
              </el-form-item>
              <button class="login-code" type="button" title="点击刷新验证码" @click="getCode">
                <img v-if="codeUrl" :src="codeUrl" alt="验证码" />
                <span v-else>刷新</span>
              </button>
            </div>
          </div>

          <div class="form-options">
            <el-checkbox v-model="loginForm.rememberMe" class="remember-checkbox">记住密码</el-checkbox>
            <button type="button" class="security-note register-toggle" @click="switchToRegister">新用户注册</button>
          </div>

          <div v-if="errorMessage" class="error-msg" role="alert" aria-live="polite">
            {{ errorMessage }}
          </div>

          <button
            class="btn-login"
            type="button"
            :disabled="loading"
            @click="handleLogin"
          >
            <span class="btn-text">{{ loading ? '正在登录...' : '登 录' }}</span>
            <span class="btn-hover-content" aria-hidden="true">
              <span>{{ loading ? '正在登录' : '进入系统' }}</span>
              <el-icon :size="16"><ArrowRight /></el-icon>
            </span>
          </button>

        </el-form>

        <footer class="login-footer">
          <span>“双碳”目标下企业社会责任的法治评价系统</span>
          <span>Copyright © {{ currentYear }}</span>
        </footer>
      </div>

      <div v-else class="form-container register-form-container">
        <header class="form-header">
          <h1>企业用户注册</h1>
          <p>注册时填写企业名称和社会信用代码，提交后锁定企业</p>
        </header>

        <el-form
          ref="registerRef"
          :model="registerForm"
          :rules="registerRules"
          class="login-form"
          hide-required-asterisk
        >
          <div class="form-group">
            <label class="field-label" for="registerUsername">账号</label>
            <el-form-item prop="username" class="login-field">
              <el-input
                id="registerUsername"
                v-model="registerForm.username"
                size="large"
                autocomplete="username"
                placeholder="请输入账号"
                @keyup.enter="handleRegister"
              />
            </el-form-item>
          </div>

          <div class="form-group">
            <label class="field-label" for="registerNickName">昵称</label>
            <el-form-item prop="nickName" class="login-field">
              <el-input
                id="registerNickName"
                v-model="registerForm.nickName"
                size="large"
                maxlength="30"
                placeholder="请输入昵称"
                @keyup.enter="handleRegister"
              />
            </el-form-item>
          </div>

          <div class="form-group">
            <label class="field-label" for="registerPassword">密码</label>
            <div class="password-wrap">
              <el-form-item prop="password" class="login-field">
                <el-input
                  id="registerPassword"
                  v-model="registerForm.password"
                  :type="showRegisterPassword ? 'text' : 'password'"
                  size="large"
                  autocomplete="new-password"
                  placeholder="请输入密码"
                  @keyup.enter="handleRegister"
                />
              </el-form-item>
              <button
                class="toggle-password"
                type="button"
                :aria-label="showRegisterPassword ? '隐藏密码' : '显示密码'"
                @mousedown.prevent
                @click="showRegisterPassword = !showRegisterPassword"
              >
                <el-icon :size="20"><Hide v-if="showRegisterPassword" /><View v-else /></el-icon>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="field-label" for="registerCompany">企业名称</label>
            <el-form-item prop="companyName" class="login-field">
              <el-input
                id="registerCompany"
                v-model="registerForm.companyName"
                size="large"
                placeholder="请输入企业名称"
                @keyup.enter="handleRegister"
              />
            </el-form-item>
          </div>

          <div class="form-group">
            <label class="field-label" for="registerSocialCode">社会信用代码</label>
            <el-form-item prop="socialCreditCode" class="login-field">
              <el-input
                id="registerSocialCode"
                v-model="registerForm.socialCreditCode"
                size="large"
                maxlength="18"
                placeholder="请输入社会信用代码"
                @keyup.enter="handleRegister"
              />
            </el-form-item>
          </div>

          <div v-if="registerCaptchaEnabled" class="form-group">
            <label class="field-label" for="registerCode">验证码</label>
            <div class="captcha-row">
              <el-form-item prop="code" class="login-field captcha-field">
                <el-input
                  id="registerCode"
                  v-model="registerForm.code"
                  size="large"
                  autocomplete="off"
                  placeholder="请输入验证码"
                  @keyup.enter="handleRegister"
                />
              </el-form-item>
              <button class="login-code" type="button" title="点击刷新验证码" @click="getRegisterCode">
                <img v-if="registerCodeUrl" :src="registerCodeUrl" alt="验证码" />
                <span v-else>刷新</span>
              </button>
            </div>
          </div>

          <div v-if="registerErrorMessage" class="error-msg" role="alert" aria-live="polite">
            {{ registerErrorMessage }}
          </div>

          <button
            class="btn-login"
            type="button"
            :disabled="registerLoading"
            @click="handleRegister"
          >
            <span class="btn-text">{{ registerLoading ? '正在注册...' : '注 册' }}</span>
            <span class="btn-hover-content" aria-hidden="true">
              <span>提交注册</span>
              <el-icon :size="16"><ArrowRight /></el-icon>
            </span>
          </button>
        </el-form>

        <footer class="login-footer">
          <button type="button" class="security-note register-toggle" @click="switchToLogin">已有账号，返回登录</button>
          <span>Copyright © {{ currentYear }}</span>
        </footer>
      </div>
    </main>
  </div>
</template>

<script setup name="Login">
import { getCodeImg, register } from "@/api/login";
import Cookies from "js-cookie";
import { encrypt, decrypt } from "@/utils/jsencrypt";
import useUserStore from "@/store/modules/user";
import logoUrl from "@/assets/images/logo.png";

const userStore = useUserStore();
const route = useRoute();
const router = useRouter();
const { proxy } = getCurrentInstance();

const loginRef = ref(null);
const loginForm = ref({
  username: "admin",
  password: "admin123",
  rememberMe: false,
  code: "",
  uuid: ""
});

const loginRules = {
  username: [{ required: true, trigger: "blur", message: "请输入您的账号" }],
  password: [{ required: true, trigger: "blur", message: "请输入您的密码" }],
  code: [{ required: true, trigger: "change", message: "请输入验证码" }]
};

const codeUrl = ref("");
const loading = ref(false);
const captchaEnabled = ref(true);
const redirect = ref(undefined);
const showPassword = ref(false);
const errorMessage = ref("");
const isLoginError = ref(false);
const isShaking = ref(false);

const isRegisterMode = ref(false);
const showRegisterPassword = ref(false);
const registerLoading = ref(false);
const registerErrorMessage = ref("");
const registerCaptchaEnabled = ref(true);
const registerCodeUrl = ref("");
const registerForm = ref({
  username: "",
  nickName: "",
  password: "",
  code: "",
  uuid: "",
  companyName: "",
  socialCreditCode: ""
});
const registerRules = {
  username: [{ required: true, trigger: "blur", message: "请输入账号" }],
  nickName: [{ required: true, trigger: "blur", message: "请输入昵称" }],
  password: [{ required: true, trigger: "blur", message: "请输入密码" }],
  code: [{ required: true, trigger: "change", message: "请输入验证码" }],
  companyName: [{ required: true, trigger: "blur", message: "请输入企业名称" }],
  socialCreditCode: [
    { required: true, trigger: "blur", message: "请输入社会信用代码" },
    { pattern: /^[0-9A-Z]{18}$/i, trigger: "blur", message: "社会信用代码必须为 18 位" }
  ]
};

const isTyping = ref(false);
const isPasswordFocused = ref(false);
const isLookingAtEachOther = ref(false);
const isPurpleBlinking = ref(false);
const isBlackBlinking = ref(false);
const isPurplePeeking = ref(false);

const charPurple = ref(null);
const charBlack = ref(null);
const charOrange = ref(null);
const charYellow = ref(null);
const purpleEyes = ref(null);
const purpleEyeL = ref(null);
const purpleEyeR = ref(null);
const purplePupilL = ref(null);
const purplePupilR = ref(null);
const blackEyes = ref(null);
const blackEyeL = ref(null);
const blackEyeR = ref(null);
const blackPupilL = ref(null);
const blackPupilR = ref(null);
const orangeEyes = ref(null);
const orangePupilL = ref(null);
const orangePupilR = ref(null);
const orangeMouth = ref(null);
const yellowEyes = ref(null);
const yellowPupilL = ref(null);
const yellowPupilR = ref(null);
const yellowMouth = ref(null);

const currentYear = new Date().getFullYear();
const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let typingTimer = null;
let errorRecoverTimer = null;
let shakeTimer = null;
let blinkPurpleTimer = null;
let blinkBlackTimer = null;
let peekTimer = null;

watch(
  route,
  (newRoute) => {
    redirect.value = newRoute.query && newRoute.query.redirect;
  },
  { immediate: true }
);

onMounted(() => {
  window.addEventListener("mousemove", handleMouseMove, { passive: true });
  window.addEventListener("resize", updateCharacters);
  schedulingPurpleBlink();
  schedulingBlackBlink();
  updateCharacters();
});

onBeforeUnmount(() => {
  window.removeEventListener("mousemove", handleMouseMove);
  window.removeEventListener("resize", updateCharacters);
  clearTimeout(typingTimer);
  clearTimeout(errorRecoverTimer);
  clearTimeout(shakeTimer);
  clearTimeout(blinkPurpleTimer);
  clearTimeout(blinkBlackTimer);
  clearTimeout(peekTimer);
});

function handleMouseMove(event) {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
  if (!isTyping.value && !isLoginError.value) {
    updateCharacters();
  }
}

function handleFormInput() {
  nextTick(updateCharacters);
}

function handleUsernameFocus() {
  setTyping(true);
}

function handleUsernameBlur() {
  setTyping(false);
}

function handlePasswordFocus() {
  isPasswordFocused.value = true;
  updateCharacters();
}

function handlePasswordBlur() {
  isPasswordFocused.value = false;
  updateCharacters();
}

function setTyping(typing) {
  isTyping.value = typing;
  clearTimeout(typingTimer);
  if (typing) {
    isLookingAtEachOther.value = true;
    typingTimer = setTimeout(() => {
      isLookingAtEachOther.value = false;
      updateCharacters();
    }, 800);
  } else {
    isLookingAtEachOther.value = false;
  }
  updateCharacters();
}

function togglePassword() {
  showPassword.value = !showPassword.value;
  updateCharacters();
  if (showPassword.value) {
    schedulingPeek();
  } else {
    clearTimeout(peekTimer);
    isPurplePeeking.value = false;
    updateCharacters();
  }
}

function schedulingPurpleBlink() {
  blinkPurpleTimer = setTimeout(() => {
    isPurpleBlinking.value = true;
    updateCharacters();
    blinkPurpleTimer = setTimeout(() => {
      isPurpleBlinking.value = false;
      updateCharacters();
      schedulingPurpleBlink();
    }, 150);
  }, Math.random() * 4000 + 3000);
}

function schedulingBlackBlink() {
  blinkBlackTimer = setTimeout(() => {
    isBlackBlinking.value = true;
    updateCharacters();
    blinkBlackTimer = setTimeout(() => {
      isBlackBlinking.value = false;
      updateCharacters();
      schedulingBlackBlink();
    }, 150);
  }, Math.random() * 4000 + 3000);
}

function schedulingPeek() {
  clearTimeout(peekTimer);
  if (!showPassword.value || !loginForm.value.password) return;
  peekTimer = setTimeout(() => {
    if (!showPassword.value || !loginForm.value.password) return;
    isPurplePeeking.value = true;
    updateCharacters();
    peekTimer = setTimeout(() => {
      isPurplePeeking.value = false;
      updateCharacters();
      schedulingPeek();
    }, 800);
  }, Math.random() * 2000 + 1800);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function calcPosition(element) {
  if (!element) return { faceX: 0, faceY: 0, bodySkew: 0 };
  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 3;
  const deltaX = mouse.x - centerX;
  const deltaY = mouse.y - centerY;
  return {
    faceX: clamp(deltaX / 20, -15, 15),
    faceY: clamp(deltaY / 30, -10, 10),
    bodySkew: clamp(-deltaX / 120, -6, 6)
  };
}

function calcPupilOffset(element, maxDistance) {
  if (!element) return { x: 0, y: 0 };
  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const deltaX = mouse.x - centerX;
  const deltaY = mouse.y - centerY;
  const distance = Math.min(Math.sqrt(deltaX * deltaX + deltaY * deltaY), maxDistance);
  const angle = Math.atan2(deltaY, deltaX);
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance
  };
}

function updateCharacters() {
  if (!charPurple.value || !charBlack.value || !charOrange.value || !charYellow.value) return;

  const purplePos = calcPosition(charPurple.value);
  const blackPos = calcPosition(charBlack.value);
  const orangePos = calcPosition(charOrange.value);
  const yellowPos = calcPosition(charYellow.value);
  const passwordLength = loginForm.value.password.length;
  const isShowingPassword = passwordLength > 0 && showPassword.value;
  const isLookingAway = isPasswordFocused.value && !showPassword.value;

  if (isShowingPassword) {
    charPurple.value.style.transform = "skewX(0deg)";
    charPurple.value.style.height = "370px";
  } else if (isLookingAway) {
    charPurple.value.style.transform = "skewX(-14deg) translateX(-20px)";
    charPurple.value.style.height = "410px";
  } else if (isTyping.value) {
    charPurple.value.style.transform = `skewX(${purplePos.bodySkew - 12}deg) translateX(40px)`;
    charPurple.value.style.height = "410px";
  } else {
    charPurple.value.style.transform = `skewX(${purplePos.bodySkew}deg)`;
    charPurple.value.style.height = "370px";
  }

  purpleEyeL.value.style.height = isPurpleBlinking.value ? "2px" : "18px";
  purpleEyeR.value.style.height = isPurpleBlinking.value ? "2px" : "18px";

  if (isLoginError.value) {
    purpleEyes.value.style.left = "30px";
    purpleEyes.value.style.top = "55px";
    purplePupilL.value.style.transform = "translate(-3px, 4px)";
    purplePupilR.value.style.transform = "translate(-3px, 4px)";
  } else if (isLookingAway) {
    purpleEyes.value.style.left = "20px";
    purpleEyes.value.style.top = "25px";
    purplePupilL.value.style.transform = "translate(-5px, -5px)";
    purplePupilR.value.style.transform = "translate(-5px, -5px)";
  } else if (isShowingPassword) {
    purpleEyes.value.style.left = "20px";
    purpleEyes.value.style.top = "35px";
    const pupilX = isPurplePeeking.value ? 4 : -4;
    const pupilY = isPurplePeeking.value ? 5 : -4;
    purplePupilL.value.style.transform = `translate(${pupilX}px, ${pupilY}px)`;
    purplePupilR.value.style.transform = `translate(${pupilX}px, ${pupilY}px)`;
  } else if (isLookingAtEachOther.value) {
    purpleEyes.value.style.left = "55px";
    purpleEyes.value.style.top = "65px";
    purplePupilL.value.style.transform = "translate(3px, 4px)";
    purplePupilR.value.style.transform = "translate(3px, 4px)";
  } else {
    purpleEyes.value.style.left = `${45 + purplePos.faceX}px`;
    purpleEyes.value.style.top = `${40 + purplePos.faceY}px`;
    const offset = calcPupilOffset(purpleEyeL.value, 5);
    purplePupilL.value.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
    purplePupilR.value.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
  }

  if (isShowingPassword) {
    charBlack.value.style.transform = "skewX(0deg)";
  } else if (isLookingAway) {
    charBlack.value.style.transform = "skewX(12deg) translateX(-10px)";
  } else if (isLookingAtEachOther.value) {
    charBlack.value.style.transform = `skewX(${blackPos.bodySkew * 1.5 + 10}deg) translateX(20px)`;
  } else if (isTyping.value) {
    charBlack.value.style.transform = `skewX(${blackPos.bodySkew * 1.5}deg)`;
  } else {
    charBlack.value.style.transform = `skewX(${blackPos.bodySkew}deg)`;
  }

  blackEyeL.value.style.height = isBlackBlinking.value ? "2px" : "16px";
  blackEyeR.value.style.height = isBlackBlinking.value ? "2px" : "16px";

  if (isLoginError.value) {
    blackEyes.value.style.left = "15px";
    blackEyes.value.style.top = "40px";
    blackPupilL.value.style.transform = "translate(-3px, 4px)";
    blackPupilR.value.style.transform = "translate(-3px, 4px)";
  } else if (isLookingAway) {
    blackEyes.value.style.left = "10px";
    blackEyes.value.style.top = "20px";
    blackPupilL.value.style.transform = "translate(-4px, -5px)";
    blackPupilR.value.style.transform = "translate(-4px, -5px)";
  } else if (isShowingPassword) {
    blackEyes.value.style.left = "10px";
    blackEyes.value.style.top = "28px";
    blackPupilL.value.style.transform = "translate(-4px, -4px)";
    blackPupilR.value.style.transform = "translate(-4px, -4px)";
  } else if (isLookingAtEachOther.value) {
    blackEyes.value.style.left = "32px";
    blackEyes.value.style.top = "12px";
    blackPupilL.value.style.transform = "translate(0px, -4px)";
    blackPupilR.value.style.transform = "translate(0px, -4px)";
  } else {
    blackEyes.value.style.left = `${26 + blackPos.faceX}px`;
    blackEyes.value.style.top = `${32 + blackPos.faceY}px`;
    const offset = calcPupilOffset(blackEyeL.value, 4);
    blackPupilL.value.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
    blackPupilR.value.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
  }

  if (isLoginError.value) {
    if (orangeMouth.value) {
      orangeMouth.value.style.left = `${80 + orangePos.faceX}px`;
      orangeMouth.value.style.top = "130px";
    }
  }
  charOrange.value.style.transform = isShowingPassword
    ? "skewX(0deg)"
    : `skewX(${orangePos.bodySkew}deg)`;

  if (isLoginError.value) {
    orangeEyes.value.style.left = "60px";
    orangeEyes.value.style.top = "95px";
    orangePupilL.value.style.transform = "translate(-3px, 4px)";
    orangePupilR.value.style.transform = "translate(-3px, 4px)";
  } else if (isLookingAway) {
    orangeEyes.value.style.left = "50px";
    orangeEyes.value.style.top = "75px";
    orangePupilL.value.style.transform = "translate(-5px, -5px)";
    orangePupilR.value.style.transform = "translate(-5px, -5px)";
  } else if (isShowingPassword) {
    orangeEyes.value.style.left = "50px";
    orangeEyes.value.style.top = "85px";
    orangePupilL.value.style.transform = "translate(-5px, -4px)";
    orangePupilR.value.style.transform = "translate(-5px, -4px)";
  } else {
    orangeEyes.value.style.left = `${82 + orangePos.faceX}px`;
    orangeEyes.value.style.top = `${90 + orangePos.faceY}px`;
    const offset = calcPupilOffset(orangePupilL.value, 5);
    orangePupilL.value.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
    orangePupilR.value.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
  }

  charYellow.value.style.transform = isShowingPassword
    ? "skewX(0deg)"
    : `skewX(${yellowPos.bodySkew}deg)`;

  if (isLoginError.value) {
    yellowEyes.value.style.left = "35px";
    yellowEyes.value.style.top = "45px";
    yellowPupilL.value.style.transform = "translate(-3px, 4px)";
    yellowPupilR.value.style.transform = "translate(-3px, 4px)";
    yellowMouth.value.style.left = "30px";
    yellowMouth.value.style.top = "92px";
    yellowMouth.value.style.transform = "rotate(-8deg)";
  } else if (isLookingAway) {
    yellowEyes.value.style.left = "20px";
    yellowEyes.value.style.top = "30px";
    yellowPupilL.value.style.transform = "translate(-5px, -5px)";
    yellowPupilR.value.style.transform = "translate(-5px, -5px)";
    yellowMouth.value.style.left = "15px";
    yellowMouth.value.style.top = "78px";
    yellowMouth.value.style.transform = "rotate(0deg)";
  } else if (isShowingPassword) {
    yellowEyes.value.style.left = "20px";
    yellowEyes.value.style.top = "35px";
    yellowPupilL.value.style.transform = "translate(-5px, -4px)";
    yellowPupilR.value.style.transform = "translate(-5px, -4px)";
    yellowMouth.value.style.left = "10px";
    yellowMouth.value.style.top = "88px";
    yellowMouth.value.style.transform = "rotate(0deg)";
  } else {
    yellowEyes.value.style.left = `${52 + yellowPos.faceX}px`;
    yellowEyes.value.style.top = `${40 + yellowPos.faceY}px`;
    const offset = calcPupilOffset(yellowPupilL.value, 5);
    yellowPupilL.value.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
    yellowPupilR.value.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
    yellowMouth.value.style.left = `${40 + yellowPos.faceX}px`;
    yellowMouth.value.style.top = `${88 + yellowPos.faceY}px`;
    yellowMouth.value.style.transform = "rotate(0deg)";
  }
}

function triggerLoginError() {
  clearTimeout(errorRecoverTimer);
  clearTimeout(shakeTimer);
  isLoginError.value = true;
  isPasswordFocused.value = false;
  isShaking.value = false;
  updateCharacters();
  shakeTimer = setTimeout(() => {
    isShaking.value = true;
  }, 350);
  errorRecoverTimer = setTimeout(() => {
    isLoginError.value = false;
    isShaking.value = false;
    updateCharacters();
  }, 2600);
}

function handleLogin() {
  errorMessage.value = "";
  loginRef.value.validate((valid) => {
    if (!valid) {
      errorMessage.value = "请检查账号、密码和验证码是否填写完整。";
      triggerLoginError();
      return;
    }

    loading.value = true;
    if (loginForm.value.rememberMe) {
      Cookies.set("username", loginForm.value.username, { expires: 30 });
      Cookies.set("password", encrypt(loginForm.value.password), { expires: 30 });
      Cookies.set("rememberMe", loginForm.value.rememberMe, { expires: 30 });
    } else {
      Cookies.remove("username");
      Cookies.remove("password");
      Cookies.remove("rememberMe");
    }

    userStore
      .login(loginForm.value)
      .then(() => {
        const query = route.query;
        const otherQueryParams = Object.keys(query).reduce((result, key) => {
          if (key !== "redirect") {
            result[key] = query[key];
          }
          return result;
        }, {});
        router.push({ path: redirect.value || "/", query: otherQueryParams });
      })
      .catch((error) => {
        loading.value = false;
        errorMessage.value =
          typeof error === "string" && error !== "error"
            ? error
            : "登录失败，请检查账号、密码或验证码后重试。";
        triggerLoginError();
        if (captchaEnabled.value) {
          getCode();
        }
      });
  });
}

function switchToRegister() {
  isRegisterMode.value = true;
  registerErrorMessage.value = "";
  getRegisterCode();
}

function switchToLogin() {
  isRegisterMode.value = false;
  registerErrorMessage.value = "";
}

function getRegisterCode() {
  getCodeImg().then((response) => {
    registerCaptchaEnabled.value = response.captchaEnabled === undefined ? true : response.captchaEnabled;
    if (registerCaptchaEnabled.value) {
      registerCodeUrl.value = String(response.img || '').startsWith('data:')
        ? response.img
        : "data:image/gif;base64," + response.img;
      registerForm.value.uuid = response.uuid;
    }
  });
}

function handleRegister() {
  registerErrorMessage.value = "";
  proxy.$refs.registerRef.validate((valid) => {
    if (!valid) {
      registerErrorMessage.value = "请检查注册信息是否填写完整。";
      return;
    }
    registerLoading.value = true;
    register({
      username: registerForm.value.username.trim(),
      nickName: registerForm.value.nickName,
      password: registerForm.value.password,
      code: registerForm.value.code,
      uuid: registerForm.value.uuid,
      companyName: registerForm.value.companyName,
      socialCreditCode: registerForm.value.socialCreditCode
    }).then(() => {
      proxy.$modal.msgSuccess("注册成功，请登录");
      switchToLogin();
    }).catch((error) => {
      registerErrorMessage.value =
        typeof error === "string" && error !== "error"
          ? error
          : "注册失败，请检查信息后重试。";
      if (registerCaptchaEnabled.value) {
        getRegisterCode();
      }
    }).finally(() => {
      registerLoading.value = false;
    });
  });
}

function getCode() {
  getCodeImg().then((response) => {
    captchaEnabled.value = response.captchaEnabled === undefined ? true : response.captchaEnabled;
    if (captchaEnabled.value) {
      codeUrl.value = String(response.img || '').startsWith('data:')
        ? response.img
        : "data:image/gif;base64," + response.img;
      loginForm.value.uuid = response.uuid;
    }
  });
}

function getCookie() {
  const username = Cookies.get("username");
  const password = Cookies.get("password");
  const rememberMe = Cookies.get("rememberMe");
  loginForm.value.username = username === undefined ? loginForm.value.username : username;
  loginForm.value.password = password === undefined ? loginForm.value.password : decrypt(password);
  loginForm.value.rememberMe = rememberMe === undefined ? false : Boolean(rememberMe);
}

getCode();
getCookie();
</script>

<style lang="scss" scoped>
.legal-login-page {
  --accent: #426f8f;
  --ink: #2e3e47;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  width: 100%;
  height: 100%;
  min-height: 100%;
  background: #fffefa;
  color: var(--ink);
  font-family: "Inter", "PingFang SC", "Microsoft YaHei", "Helvetica Neue", sans-serif;
}

.login-visual {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 0;
  padding: 36px 48px 28px;
  overflow: hidden;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.12), transparent 45%),
    linear-gradient(135deg, #e8ecef 0%, #dde5e9 50%, #d2dde3 100%);
}

.login-visual::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.18) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.18) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.5), transparent 82%);
}

.brand-row {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-emblem {
  width: 44px;
  height: 44px;
  flex: none;
  object-fit: contain;
  mix-blend-mode: multiply;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.brand-name {
  color: #2e3e47;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
}

.brand-subtitle {
  color: #64747d;
  font-size: 13px;
  line-height: 1.3;
  margin-left: 20px;
}

.characters-wrapper {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-height: 0;
  flex: 1;
}

.characters-scene {
  position: relative;
  width: 480px;
  height: 360px;
  flex: none;
}

.character {
  position: absolute;
  bottom: 0;
  transition: transform 0.7s ease-in-out, height 0.7s ease-in-out;
  transform-origin: bottom center;
}

.char-purple {
  left: 60px;
  width: 170px;
  height: 370px;
  border-radius: 10px 10px 0 0;
  background: #5b88a5;
  z-index: 1;
}

.char-black {
  left: 220px;
  width: 115px;
  height: 290px;
  border-radius: 8px 8px 0 0;
  background: #35434b;
  z-index: 2;
}

.char-orange {
  left: 0;
  width: 230px;
  height: 190px;
  border-radius: 115px 115px 0 0;
  background: #d8a27c;
  z-index: 3;
}

.char-yellow {
  left: 290px;
  width: 135px;
  height: 215px;
  border-radius: 68px 68px 0 0;
  background: #d9c67f;
  z-index: 4;
}

.eyes {
  position: absolute;
  display: flex;
  transition: left 0.7s ease-in-out, top 0.7s ease-in-out;
}

.eyeball {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 50%;
  background: #fff;
  transition: height 0.15s ease;
}

.pupil {
  border-radius: 50%;
  background: #35434b;
  transition: transform 0.1s ease-out;
}

.bare-pupil {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #35434b;
  transition: transform 0.7s ease-in-out;
}

.yellow-mouth {
  position: absolute;
  width: 50px;
  height: 4px;
  border-radius: 2px;
  background: #35434b;
  transition: left 0.7s ease-in-out, top 0.7s ease-in-out, transform 0.7s ease-in-out;
}

.orange-mouth {
  position: absolute;
  width: 28px;
  height: 14px;
  border: 3px solid #35434b;
  border-top: none;
  border-radius: 0 0 14px 14px;
  opacity: 0;
  transition: left 0.7s ease-in-out, top 0.7s ease-in-out, opacity 0.3s ease;
}

.orange-mouth.visible {
  opacity: 1;
}

@keyframes shakeHead {
  0%,
  100% {
    translate: 0 0;
  }
  10% {
    translate: -9px 0;
  }
  20% {
    translate: 7px 0;
  }
  30% {
    translate: -6px 0;
  }
  40% {
    translate: 5px 0;
  }
  50% {
    translate: -4px 0;
  }
  60% {
    translate: 3px 0;
  }
  70% {
    translate: -2px 0;
  }
  80% {
    translate: 1px 0;
  }
  90% {
    translate: -0.5px 0;
  }
}

.shake-head {
  animation: shakeHead 0.8s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

.visual-footer {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  color: rgba(62, 78, 88, 0.64);
  font-size: 12px;
}

.visual-footer-copy {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.visual-footer-copy span:first-child {
  color: rgba(54, 69, 79, 0.88);
  font-weight: 600;
}

.visual-year {
  font-variant-numeric: tabular-nums;
  letter-spacing: 1px;
}

.login-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 40px;
  overflow-y: auto;
  background: #fffefa;
}

.form-container {
  width: 100%;
  max-width: 400px;
  padding: 24px 0;
}

.sparkle-icon {
  display: flex;
  justify-content: center;
  margin-bottom: 22px;
}

.sparkle-icon svg {
  width: 30px;
  height: 30px;
}

.form-header {
  margin-bottom: 34px;
  padding-bottom: 0;
  border-bottom: none;
  color: var(--ink);
  font-size: inherit;
  text-align: center;
  margin-inline: 0;
}

.form-header h1 {
  margin: 0 0 8px;
  color: var(--ink);
  font-size: 28px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: 0;
}

.form-header p {
  margin: 0;
  color: #8a8a91;
  font-size: 13px;
  line-height: 1.6;
}

.login-form {
  width: 100%;
}

.form-group {
  margin-bottom: 18px;
}

.field-label {
  display: block;
  margin-bottom: 7px;
  color: #333;
  font-size: 13px;
  font-weight: 500;
}

.login-field {
  margin-bottom: 0;
}

.login-field :deep(.el-form-item__content) {
  line-height: normal;
}

.login-field :deep(.el-input__wrapper) {
  padding: 0 2px;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  border-bottom: 1.5px solid #e0e0e0;
  transition: border-color 0.25s ease;
}

.login-field :deep(.el-input__wrapper:hover) {
  box-shadow: none;
  border-bottom-color: #bdb4cb;
}

.login-field :deep(.el-input__wrapper.is-focus) {
  box-shadow: none;
  border-bottom-color: var(--accent);
}

.login-field :deep(.el-input__inner) {
  height: 47px;
  color: var(--ink);
  font-family: inherit;
  font-size: 15px;
}

.login-field :deep(.el-select__wrapper) {
  min-height: 47px;
  padding: 0 2px;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  border-bottom: 1.5px solid #e0e0e0;
  transition: border-color 0.25s ease;
}

.login-field :deep(.el-select__wrapper:hover) {
  box-shadow: none;
  border-bottom-color: #bdb4cb;
}

.login-field :deep(.el-select__wrapper.is-focused) {
  box-shadow: none;
  border-bottom-color: var(--accent);
}

.login-field :deep(.el-select__placeholder) {
  color: #c9c9ce;
  font-size: 15px;
}

.login-field :deep(.el-select__selected-item) {
  color: var(--ink);
  font-size: 15px;
}

.login-field :deep(.el-input__inner::placeholder) {
  color: #c9c9ce;
}

.login-field :deep(.el-form-item__error) {
  position: static;
  padding-top: 5px;
  color: #dc2626;
  font-size: 12px;
}

.login-field.is-error :deep(.el-input__wrapper) {
  border-bottom-color: #dc2626;
}

.password-wrap {
  position: relative;
}

.toggle-password {
  position: absolute;
  top: 23px;
  right: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #77737f;
  cursor: pointer;
  transform: translateY(-50%);
  transition: color 0.2s ease, background 0.2s ease;
}

.toggle-password:hover {
  background: #eef4f1;
  color: var(--accent);
}

.captcha-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.captcha-field {
  flex: 1;
  min-width: 0;
}

.login-code {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 112px;
  height: 48px;
  flex: none;
  overflow: hidden;
  padding: 0;
  border: 1px solid #e6e2eb;
  border-radius: 8px;
  background: #faf9fc;
  color: #7d8a93;
  font-size: 12px;
  cursor: pointer;
}

.login-code img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 18px 0 20px;
}

.remember-checkbox {
  --el-checkbox-checked-bg-color: var(--accent);
  --el-checkbox-checked-input-border-color: var(--accent);
  --el-checkbox-input-border-color-hover: var(--accent);
  --el-checkbox-checked-text-color: #555;
  --el-checkbox-text-color: #555;
  height: auto;
  font-size: 13px;
}

.remember-checkbox :deep(.el-checkbox__inner) {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.remember-checkbox :deep(.el-checkbox__inner::after) {
  left: 5px;
  top: 2px;
  height: 8px;
  width: 3px;
}

.security-note {
  color: #9a96a0;
  font-size: 12px;
}

.register-toggle {
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: #9a96a0;
  font-size: 12px;
}

.register-toggle:hover {
  color: var(--accent);
}

.error-msg {
  margin: -4px 0 16px;
  padding: 10px 14px;
  border: 1px solid rgba(220, 38, 38, 0.18);
  border-radius: 10px;
  background: rgba(220, 38, 38, 0.06);
  color: #c02626;
  font-size: 13px;
  line-height: 1.5;
}

.btn-login {
  position: relative;
  width: 100%;
  height: 50px;
  margin-bottom: 2px;
  overflow: hidden;
  padding: 0 24px;
  border: 1.5px solid var(--accent);
  border-radius: 25px;
  background: var(--accent);
  color: #fff;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.3s ease, background 0.3s ease;
}

.btn-login .btn-text {
  display: inline-block;
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.btn-hover-content {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 25px;
  background: #315f7e;
  color: #fff;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.btn-login:hover:not(:disabled) .btn-text {
  opacity: 0;
  transform: translateX(40px);
}

.btn-login:hover:not(:disabled) .btn-hover-content {
  opacity: 1;
}

.btn-login:focus-visible {
  outline: 3px solid rgba(66, 111, 143, 0.24);
  outline-offset: 3px;
}

.btn-login:disabled {
  cursor: wait;
  opacity: 0.72;
}

.login-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 38px;
  padding-top: 16px;
  border-top: 1px solid #f0eef2;
  color: #b3b0b8;
  font-size: 11px;
}

@media (max-width: 1200px) {
  .login-visual {
    padding-right: 34px;
    padding-left: 34px;
  }

  .brand-name {
    max-width: 360px;
    font-size: 18px;
    line-height: 1.35;
    white-space: normal;
  }

  .characters-scene {
    transform: scale(0.86);
    transform-origin: center bottom;
  }
}

@media (max-width: 900px) {
  .legal-login-page {
    grid-template-columns: minmax(0, 1fr);
  }

  .login-visual {
    display: none;
  }

  .login-panel {
    padding: 32px 24px;
    background:
      linear-gradient(180deg, rgba(217, 224, 218, 0.5), transparent 28%),
      #fffefa;
  }

  .form-container {
    max-width: 430px;
  }
}

@media (max-width: 480px) {
  .login-panel {
    align-items: flex-start;
    padding: 28px 20px;
  }

  .form-container {
    padding-top: 10px;
  }

  .form-header h1 {
    font-size: 25px;
  }

  .login-code {
    width: 96px;
  }

  .login-footer {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }
}

@media (max-height: 720px) and (min-width: 901px) {
  .login-visual {
    padding-top: 24px;
    padding-bottom: 20px;
  }

  .characters-scene {
    transform: scale(0.8);
    transform-origin: center bottom;
  }

  .form-container {
    padding: 8px 0;
  }

  .form-header {
    margin-bottom: 24px;
  }

  .login-footer {
    margin-top: 24px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .character,
  .eyes,
  .eyeball,
  .pupil,
  .bare-pupil,
  .yellow-mouth,
  .orange-mouth,
  .btn-login,
  .btn-text,
  .btn-hover-content {
    transition-duration: 0.01ms !important;
  }

  .shake-head {
    animation: none !important;
  }
}
</style>

import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { delay, Observable, of } from 'rxjs';
import { LiveIconComponent } from '../../presentation/live-icon.component';
import {
  ACQUISITION_SOURCES,
  checkEmailAvailable,
  checkEqualValues,
  checkMustContainQuestionMark,
  RESERVED_DEMO_EMAIL,
  SignupRole,
} from './forms-demo.model';
import { LiveAppTelemetry } from '../../domain/live-app-registry.model';

function equalValuesValidator(controlName1: string, controlName2: string) {
  return (control: AbstractControl): ValidationErrors | null => {
    const val1 = String(control.get(controlName1)?.value ?? '');
    const val2 = String(control.get(controlName2)?.value ?? '');
    return checkEqualValues(val1, val2) ? null : { valuesNotEqual: true };
  };
}

function mustContainQuestionMarkValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '');
  return checkMustContainQuestionMark(value) ? null : { doesNotContainQuestionMark: true };
}

function emailIsUniqueAsyncValidator(
  control: AbstractControl,
): Observable<ValidationErrors | null> {
  const value = String(control.value ?? '');
  return of(checkEmailAvailable(value) ? null : { notUnique: true }).pipe(delay(250));
}

const SNAPSHOT_ROOT = 'code-snapshots/13-forms/16-multi-input-validator/src/app/auth';

@Component({
  selector: 'app-forms-live',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, LiveIconComponent],
  template: `
    <div class="bg-[#112224] text-teal-50 p-5 sm:p-7 space-y-6">
      <!-- Form Mode Switcher -->
      <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-teal-500/20">
        <div>
          <h3 class="font-display text-base font-bold text-white">
            Reactive Forms &amp; Custom Validators
          </h3>
          <p class="text-xs text-teal-200/75">
            Prova validatori cross-field (<code class="text-teal-300">equalValues</code>),
            <code class="text-teal-300">FormArray</code> e validatori asincroni
          </p>
        </div>

        <div class="inline-flex rounded-lg bg-[#193033] p-1 border border-teal-500/25">
          <button
            type="button"
            (click)="setActiveTab('signup')"
            class="px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer"
            [class]="activeTab() === 'signup' ? 'bg-teal-400 text-slate-950' : 'text-teal-100 hover:text-white'"
          >
            Signup (Multi-Input)
          </button>
          <button
            type="button"
            (click)="setActiveTab('login')"
            class="px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer"
            [class]="activeTab() === 'login' ? 'bg-teal-400 text-slate-950' : 'text-teal-100 hover:text-white'"
          >
            Login (Async Validator)
          </button>
        </div>
      </div>

      @if (activeTab() === 'signup') {
        <form
          [formGroup]="signupForm"
          (ngSubmit)="onSignupSubmit()"
          class="bg-[#182E31] border border-teal-500/25 rounded-xl p-5 space-y-4"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-mono text-teal-300">
              Status: <strong>{{ signupForm.status }}</strong>
            </span>
            <button
              type="button"
              (click)="fillValidSignup()"
              class="text-xs font-medium text-teal-200 hover:text-white underline underline-offset-2 cursor-pointer"
            >
              Compila esempio valido
            </button>
          </div>

          <!-- Email -->
          <div>
            <label for="sf-email" class="block text-xs font-medium text-teal-100 mb-1">Email</label>
            <input
              id="sf-email"
              type="email"
              formControlName="email"
              placeholder="nome@esempio.it"
              class="w-full rounded-lg bg-[#102022] border border-teal-500/30 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-300"
            />
          </div>

          <!-- Nested FormGroup: passwords with cross-field validator -->
          <div formGroupName="passwords" class="rounded-lg bg-[#122427] border border-teal-500/20 p-3.5 space-y-3">
            <p class="text-[11px] font-mono text-teal-300">
              Nested FormGroup("passwords") · equalValues('password', 'confirmPassword')
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="sf-pass" class="block text-xs text-teal-100 mb-1">Password (min 6)</label>
                <input
                  id="sf-pass"
                  type="password"
                  formControlName="password"
                  class="w-full rounded-lg bg-[#0D1A1C] border border-teal-500/30 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-300"
                />
              </div>
              <div>
                <label for="sf-confirm" class="block text-xs text-teal-100 mb-1">Confirm Password</label>
                <input
                  id="sf-confirm"
                  type="password"
                  formControlName="confirmPassword"
                  class="w-full rounded-lg bg-[#0D1A1C] border border-teal-500/30 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-300"
                />
              </div>
            </div>
            @if (passwordsMismatch()) {
              <p class="text-xs text-rose-300 font-medium">
                Errore multi-input: le due password non coincidono (valuesNotEqual).
              </p>
            }
          </div>

          <!-- Name + Role -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label for="sf-first" class="block text-xs text-teal-100 mb-1">First Name</label>
              <input
                id="sf-first"
                type="text"
                formControlName="firstName"
                class="w-full rounded-lg bg-[#102022] border border-teal-500/30 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-300"
              />
            </div>
            <div>
              <label for="sf-last" class="block text-xs text-teal-100 mb-1">Last Name</label>
              <input
                id="sf-last"
                type="text"
                formControlName="lastName"
                class="w-full rounded-lg bg-[#102022] border border-teal-500/30 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-300"
              />
            </div>
            <div>
              <label for="sf-role" class="block text-xs text-teal-100 mb-1">Role</label>
              <select
                id="sf-role"
                formControlName="role"
                class="w-full rounded-lg bg-[#102022] border border-teal-500/30 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-300"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="employee">Employee</option>
                <option value="founder">Founder</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <!-- FormArray: Acquisition Channels -->
          <fieldset formArrayName="source" class="rounded-lg bg-[#122427] border border-teal-500/20 p-3.5">
            <legend class="text-xs font-mono text-teal-300 px-1">
              FormArray("source") · How did you find us?
            </legend>
            <div class="mt-2 flex flex-wrap gap-4">
              @for (label of sources; track label) {
                <label class="inline-flex items-center gap-2 text-xs text-teal-100 cursor-pointer">
                  <input
                    type="checkbox"
                    [formControlName]="$index"
                    class="rounded border-teal-500 bg-[#0D1A1C] accent-teal-400"
                  />
                  <span>{{ label }}</span>
                </label>
              }
            </div>
          </fieldset>

          <!-- Agree + Actions -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label class="inline-flex items-center gap-2 text-xs text-teal-100 cursor-pointer">
              <input
                type="checkbox"
                formControlName="agree"
                class="rounded border-teal-500 bg-[#0D1A1C] accent-teal-400"
              />
              <span>I agree to the terms and conditions</span>
            </label>

            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="resetSignup()"
                class="px-3 py-2 rounded-lg text-xs font-medium text-teal-200 border border-teal-500/30 hover:bg-teal-500/10 cursor-pointer"
              >
                Reset
              </button>
              <button
                type="submit"
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-400 hover:bg-teal-300 text-slate-950 transition-colors cursor-pointer"
              >
                <app-live-icon name="how_to_reg" />
                Sign up
              </button>
            </div>
          </div>
        </form>
      } @else {
        <form
          [formGroup]="loginForm"
          (ngSubmit)="onLoginSubmit()"
          class="bg-[#182E31] border border-teal-500/25 rounded-xl p-5 space-y-4"
        >
          <div class="flex items-center justify-between text-xs font-mono text-teal-300">
            <span>Status: <strong>{{ loginForm.status }}</strong></span>
            <span class="text-teal-200/75">Prova email "{{ reservedEmail }}" per errore async</span>
          </div>

          <div>
            <label for="lf-email" class="block text-xs font-medium text-teal-100 mb-1">
              Email (Async Validator: emailIsUnique)
            </label>
            <input
              id="lf-email"
              type="email"
              formControlName="email"
              placeholder="test@example.com oppure dev@angular.io"
              class="w-full rounded-lg bg-[#102022] border border-teal-500/30 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-300"
            />
            @if (loginForm.controls.email.hasError('notUnique')) {
              <p class="mt-1 text-xs text-rose-300">
                Async Validator: "{{ reservedEmail }}" è già registrata (notUnique).
              </p>
            }
          </div>

          <div>
            <label for="lf-pass" class="block text-xs font-medium text-teal-100 mb-1">
              Password (min 6 caratteri + deve contenere "?")
            </label>
            <input
              id="lf-pass"
              type="password"
              formControlName="password"
              placeholder="Es. angular?2026"
              class="w-full rounded-lg bg-[#102022] border border-teal-500/30 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-300"
            />
            @if (loginForm.controls.password.touched && loginForm.controls.password.hasError('doesNotContainQuestionMark')) {
              <p class="mt-1 text-xs text-rose-300">
                Custom Validator: la password deve includere almeno un punto interrogativo (?).
              </p>
            }
          </div>

          <div class="flex justify-end">
            <button
              type="submit"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-400 hover:bg-teal-300 text-slate-950 transition-colors cursor-pointer"
            >
              <app-live-icon name="login" />
              Login
            </button>
          </div>
        </form>
      }

      <!-- Submission Feedback Banner -->
      @if (submitFeedback()) {
        <div
          class="rounded-xl px-4 py-3 border text-xs font-mono"
          [class]="
            submitOk()
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
          "
        >
          {{ submitFeedback() }}
        </div>
      }
    </div>
  `,
})
export class FormsLiveAppComponent {
  readonly resetTick = input<number>(0);
  readonly telemetryChanged = output<LiveAppTelemetry>();

  readonly activeTab = signal<'signup' | 'login'>('signup');
  readonly submitFeedback = signal<string>('');
  readonly submitOk = signal<boolean>(true);
  readonly sources = ACQUISITION_SOURCES;
  readonly reservedEmail = RESERVED_DEMO_EMAIL;

  readonly signupForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.email, Validators.required],
    }),
    passwords: new FormGroup(
      {
        password: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.minLength(6)],
        }),
        confirmPassword: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.minLength(6)],
        }),
      },
      { validators: [equalValuesValidator('password', 'confirmPassword')] },
    ),
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    role: new FormControl<SignupRole>('student', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    source: new FormArray([
      new FormControl(false, { nonNullable: true }),
      new FormControl(false, { nonNullable: true }),
      new FormControl(false, { nonNullable: true }),
    ]),
    agree: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
  });

  readonly loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.email, Validators.required],
      asyncValidators: [emailIsUniqueAsyncValidator],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6), mustContainQuestionMarkValidator],
    }),
  });

  private lastReset = 0;

  constructor() {
    effect(() => {
      const tick = this.resetTick();
      if (tick > this.lastReset) {
        this.lastReset = tick;
        this.resetSignup();
        this.loginForm.reset({ email: '', password: '' });
        this.activeTab.set('signup');
        this.submitFeedback.set('');
        this.emitTelemetry(
          'Reset Reactive Forms',
          'Ripristinati FormGroup, FormArray e stato di validazione di Signup e Login.',
          `${SNAPSHOT_ROOT}/signup/signup.component.ts`,
        );
      }
    });
  }

  passwordsMismatch(): boolean {
    const group = this.signupForm.controls.passwords;
    return (
      group.hasError('valuesNotEqual') &&
      (group.controls.confirmPassword.dirty || group.controls.confirmPassword.touched)
    );
  }

  setActiveTab(tab: 'signup' | 'login'): void {
    this.activeTab.set(tab);
    this.submitFeedback.set('');
    this.emitTelemetry(
      tab === 'signup' ? 'Signup Reactive FormGroup' : 'Login Async & Custom Validators',
      tab === 'signup'
        ? 'Attivo il form di registrazione con FormGroup annidato "passwords" e FormArray "source".'
        : 'Attivo il form di login con validatore asincrono emailIsUnique e sincrono mustContainQuestionMark.',
      `${SNAPSHOT_ROOT}/${tab}/${tab}.component.ts`,
    );
  }

  fillValidSignup(): void {
    this.signupForm.setValue({
      email: 'elena.rossi@angular.dev',
      passwords: {
        password: 'angular-signals',
        confirmPassword: 'angular-signals',
      },
      firstName: 'Elena',
      lastName: 'Rossi',
      role: 'employee',
      source: [true, true, false],
      agree: true,
    });
    this.signupForm.markAllAsTouched();
    this.submitFeedback.set('');
    this.emitTelemetry(
      'FormGroup.setValue() tipizzato',
      'Tutti i controlli e il validatore cross-field equalValues() ora risultano VALID.',
      `${SNAPSHOT_ROOT}/signup/signup.component.ts`,
    );
  }

  resetSignup(): void {
    this.signupForm.reset({
      email: '',
      passwords: { password: '', confirmPassword: '' },
      firstName: '',
      lastName: '',
      role: 'student',
      source: [false, false, false],
      agree: false,
    });
    this.submitFeedback.set('');
  }

  onSignupSubmit(): void {
    this.signupForm.markAllAsTouched();
    if (this.signupForm.invalid) {
      this.submitOk.set(false);
      this.submitFeedback.set(
        this.signupForm.controls.passwords.hasError('valuesNotEqual')
          ? 'INVALID FORM: le password non coincidono (valuesNotEqual).'
          : 'INVALID FORM: completa tutti i campi obbligatori e accetta i termini.',
      );
      this.emitTelemetry(
        'Validazione multi-input bloccata',
        'signupForm.invalid === true: i validatori impediscono il submit finché tutti i vincoli non passano.',
        `${SNAPSHOT_ROOT}/signup/signup.component.ts`,
      );
      return;
    }

    const val = this.signupForm.getRawValue();
    const chosenSources = this.sources.filter((_, idx) => val.source[idx]);
    this.submitOk.set(true);
    this.submitFeedback.set(
      `VALID SUBMIT → ${val.firstName} ${val.lastName} (${val.role}) · Canali: ${chosenSources.join(', ') || 'nessuno'}`,
    );
    this.emitTelemetry(
      'Reactive FormGroup + FormArray Submit',
      `Registrazione valida inviata per ${val.email} con validatore multi-input superato.`,
      `${SNAPSHOT_ROOT}/signup/signup.component.ts`,
    );
  }

  onLoginSubmit(): void {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid || this.loginForm.pending) {
      this.submitOk.set(false);
      this.submitFeedback.set(
        'INVALID LOGIN: verifica che l’email non sia test@example.com e che la password contenga "?".',
      );
      this.emitTelemetry(
        'Custom + Async Validators attivi',
        'Il form di login è bloccato dai validatori emailIsUnique / mustContainQuestionMark.',
        `${SNAPSHOT_ROOT}/login/login.component.ts`,
      );
      return;
    }

    const { email } = this.loginForm.getRawValue();
    this.submitOk.set(true);
    this.submitFeedback.set(`LOGIN VALID → Autenticazione pronta per ${email}`);
    this.emitTelemetry(
      'Login Form VALID',
      `Validatore asincrono emailIsUnique e sincrono mustContainQuestionMark superati per ${email}.`,
      `${SNAPSHOT_ROOT}/login/login.component.ts`,
    );
  }

  private emitTelemetry(pattern: string, detail: string, sourcePath: string): void {
    const activeForm = this.activeTab() === 'signup' ? this.signupForm : this.loginForm;
    this.telemetryChanged.emit({
      pattern,
      detail,
      sourcePath,
      stats: [
        { label: 'Form attivo', value: this.activeTab().toUpperCase() },
        { label: 'Stato form', value: activeForm.status },
      ],
    });
  }
}

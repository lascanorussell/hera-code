import PageManager from './page-manager';
import stateCountry from './common/state-country';
import nod from './common/nod';
import validation from './common/form-validation';
import forms from './common/models/forms';
import {
    classifyForm,
    Validators,
    createPasswordValidationErrorTextObject,
    announceInputErrorMessage,
} from './common/utils/form-utils';
import { createTranslationDictionary } from './common/utils/translations-utils';

export default class Auth extends PageManager {
    constructor(context) {
        super(context);
        this.validationDictionary = createTranslationDictionary(context);
        this.formCreateSelector = 'form[data-create-account-form]';
        this.recaptcha = $('.g-recaptcha iframe[src]');
    }

    registerLoginValidation($loginForm) {
        const loginModel = forms;

        this.loginValidator = nod({
            submit: '.login-form input[type="submit"]',
            tap: announceInputErrorMessage,
        });

        this.loginValidator.add([
            {
                selector: '.login-form input[name="login_email"]',
                validate: (cb, val) => {
                    const result = loginModel.email(val);

                    cb(result);
                },
                errorMessage: this.context.useValidEmail,
            },
            {
                selector: '.login-form input[name="login_pass"]',
                validate: (cb, val) => {
                    const result = loginModel.password(val);

                    cb(result);
                },
                errorMessage: this.context.enterPass,
            },
        ]);

        $loginForm.on('submit', event => {
            this.loginValidator.performCheck();

            if (this.loginValidator.areAll('valid')) {
                return;
            }

            event.preventDefault();
        });
    }

    registerForgotPasswordValidation($forgotPasswordForm) {
        this.forgotPasswordValidator = nod({
            submit: '.forgot-password-form input[type="submit"]',
            tap: announceInputErrorMessage,
        });

        this.forgotPasswordValidator.add([
            {
                selector: '.forgot-password-form input[name="email"]',
                validate: (cb, val) => {
                    const result = forms.email(val);

                    cb(result);
                },
                errorMessage: this.context.useValidEmail,
            },
        ]);

        $forgotPasswordForm.on('submit', event => {
            this.forgotPasswordValidator.performCheck();

            if (this.forgotPasswordValidator.areAll('valid')) {
                return;
            }

            event.preventDefault();
        });
    }

    registerNewPasswordValidation() {
        const { password: enterPassword, password_match: matchPassword, invalid_password: invalidPassword } = this.validationDictionary;
        const newPasswordForm = '.new-password-form';
        const newPasswordValidator = nod({
            submit: $(`${newPasswordForm} input[type="submit"]`),
            tap: announceInputErrorMessage,
        });
        const passwordSelector = $(`${newPasswordForm} input[name="password"]`);
        const password2Selector = $(`${newPasswordForm} input[name="password_confirm"]`);
        const errorTextMessages = createPasswordValidationErrorTextObject(enterPassword, enterPassword, matchPassword, invalidPassword);
        Validators.setPasswordValidation(
            newPasswordValidator,
            passwordSelector,
            password2Selector,
            this.passwordRequirements,
            errorTextMessages,
        );
    }

    registerCreateAccountValidator($createAccountForm) {
        const validationModel = validation($createAccountForm, this.context);
        const createAccountValidator = nod({
            submit: `${this.formCreateSelector} input[type='submit']`,
            tap: announceInputErrorMessage,
        });
        const $stateElement = $('[data-field-type="State"]');
        const emailSelector = `${this.formCreateSelector} [data-field-type='EmailAddress']`;
        const $emailElement = $(emailSelector);
        const passwordSelector = `${this.formCreateSelector} [data-field-type='Password']`;
        const $passwordElement = $(passwordSelector);
        const password2Selector = `${this.formCreateSelector} [data-field-type='ConfirmPassword']`;
        const $password2Element = $(password2Selector);

        createAccountValidator.add(validationModel);

        // if ($stateElement) {
        //     let $last;

        //     // Requests the states for a country with AJAX
        //     stateCountry($stateElement, this.context, (err, field) => {
        //         if (err) {
        //             throw new Error(err);
        //         }

        //         const $field = $(field);

        //         if (createAccountValidator.getStatus($stateElement) !== 'undefined') {
        //             createAccountValidator.remove($stateElement);
        //         }

        //         if ($last) {
        //             createAccountValidator.remove($last);
        //         }

        //         if ($field.is('select')) {
        //             $last = field;
        //             Validators.setStateCountryValidation(createAccountValidator, field, this.validationDictionary.field_not_blank);
        //         } else {
        //             Validators.cleanUpStateValidation(field);
        //         }
        //     });
        // }

        if ($emailElement) {
            createAccountValidator.remove(emailSelector);
            Validators.setEmailValidation(createAccountValidator, emailSelector, this.validationDictionary.valid_email);
        }

        if ($passwordElement && $password2Element) {
            const { password: enterPassword, password_match: matchPassword, invalid_password: invalidPassword } = this.validationDictionary;

            createAccountValidator.remove(passwordSelector);
            createAccountValidator.remove(password2Selector);
            Validators.setPasswordValidation(
                createAccountValidator,
                passwordSelector,
                password2Selector,
                this.passwordRequirements,
                createPasswordValidationErrorTextObject(enterPassword, enterPassword, matchPassword, invalidPassword),
            );
        }

        $createAccountForm.on('submit', event => {
            event.preventDefault();
            createAccountValidator.performCheck();

            if (createAccountValidator.areAll('valid')) {
                const button = document.querySelector('form[data-create-account-form] button[type="submit"]');

                button.disabled = true; // Disable the button
                button.classList.add('loading__custom'); // Add loading class
                
                const email = $('#FormField_1_input').val(), password = $('#FormField_2_input').val();
                const customerData = {
                    firstName: $('#FormField_4_input').val(),
                    lastName: $('#FormField_5_input').val(),
                    email: email,
                    password: password
                };

                // GraphQL query
                const mutation = `
                    mutation RegisterCustomer($input: RegisterCustomerInput!) {
                        customer {
                            registerCustomer(input: $input) {
                                customer {
                                    entityId
                                    email
                                }
                            }
                        }
                    }
                `;

                // Sign Up
                // Make the request
                fetch('/graphql', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.context.token}`
                    },
                    body: JSON.stringify({
                        query: mutation,
                        variables: {
                            input: customerData
                        }
                    })
                })
                .then(res => res.json())
                .then(result => {
                    if (result.errors) {
                        throw new Error(result.errors[0].message);
                    }

                    if(result.data.customer.registerCustomer) {
                        $('#login_email').val(email);
                        $('#login_pass').val(password);

                        const formData = new FormData($('.login-form-sidebar form')[0]),
                            xhr = new XMLHttpRequest();

                        $.ajax({
                            type: 'POST',
                            url: '/login.php?action=check_login',
                            data: formData,
                            processData: false,
                            contentType: false,
                            xhr: function() {
                                return xhr;
                            },
                            success: function(data) {
                                window.location.href = '/login.php?action=account_created';
                            },
                            error: function (jqXHR, exception) {
                                console.log(jqXHR, exception, 'Exception')
                            },
                        });
                        
                        // const loginMutation = `
                        //     mutation Login($email: String!, $pass: String!) {
                        //         login(email: $email, password: $pass) {
                        //             result
                        //         }
                        //     }
                        // `;

                        // fetch('/graphql', {
                        //     method: 'POST',
                        //     headers: {
                        //         'Content-Type': 'application/json',
                        //         'Authorization': `Bearer ${this.context.token}`
                        //     },
                        //     body: JSON.stringify({
                        //         operationName: 'Login',
                        //         query: loginMutation,
                        //         variables: {
                        //             email: email,
                        //             pass: password
                        //         }
                        //     })
                        // })
                        // .then(res => res.json())
                        // .then(result => {
                        //     if (result.errors) {
                        //         throw new Error(result.errors[0].message);
                        //     }

                        //     // if(result.data.login.result === 'success') {
                        //     //     window.location.href = '/login.php?action=account_created';
                        //     // }
                        // });

                        // return result.data.customer.registerCustomer;
                    } else {


                        // const html = `<div class="note"><div class="alertBox alertBox--warning"><div class="alertBox-column alertBox-icon"><svg class="icon"><use xlink:href="#icon-error"></use></svg></div><p class="alertBox-column alertBox-message"><span id="alertBox-message-text">An account exists with that email, <a href="/login.php">click here</a> to log in.</span></p></div></div>`;
                    }

                    
                })
                .catch(error => {
                    console.error('Error:', error.message || error);
                });

                return;
            }
        });
    }

    /**
     * Request is made in this function to the remote endpoint and pulls back the states for country.
     */
    onReady() {
        if (!this.recaptcha.attr('title')) {
            this.recaptcha.attr('title', this.context.recaptchaTitle);
        }

        const $createAccountForm = classifyForm(this.formCreateSelector);
        const $loginForm = classifyForm('.login-form');
        const $forgotPasswordForm = classifyForm('.forgot-password-form');
        const $newPasswordForm = classifyForm('.new-password-form'); // reset password

        // Injected via auth.html
        this.passwordRequirements = this.context.passwordRequirements;

        if ($loginForm.length) {
            this.registerLoginValidation($loginForm);
        }

        if ($newPasswordForm.length) {
            this.registerNewPasswordValidation();
        }

        if ($forgotPasswordForm.length) {
            this.registerForgotPasswordValidation($forgotPasswordForm);
        }

        if ($createAccountForm.length) {
            const fieldIds = ['FormField_6', 'FormField_7', 'FormField_8', 'FormField_9', 'FormField_10', 'FormField_11', 'FormField_12', 'FormField_13']
        
            for(const fieldId of fieldIds) {
                $(`#${fieldId}`).remove();
            }
    
            const inputFields = ['FormField_4_input', 'FormField_5_input', 'FormField_1_input', 'FormField_2_input', 'FormField_3_input'];
            
            for (let i = 1; i <= inputFields.length; i++) {
                $(`#${inputFields[i - 1]}`).prop('tabindex', i);
            }
    
            $('#FormField_25 label').trigger('click');

            const $agreementElement = $('#agreement');

            if ($agreementElement.length) {
                $agreementElement.on('click', () => {
                    $createAccountForm.find('input[type=submit]').prop('disabled', !$agreementElement.prop('checked'));
                });
            }

            this.registerCreateAccountValidator($createAccountForm);
        }
    }
}

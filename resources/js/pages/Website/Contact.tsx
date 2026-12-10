import { Form } from '@inertiajs/react';

import Button from '@/components/Button';
import { Field, Input, Textarea } from '@/components/Form';
import Icon from '@/components/Icon';
import WebsiteLayout, { Section } from '@/layouts/WebsiteLayout';
import { useTranslation } from '@/lib/i18n';

export default function Contact() {
    const { t } = useTranslation();

    return (
        <WebsiteLayout title={t('Contact us')}>
            <Section>
                <div className="grid gap-gutter-xl lg:grid-cols-2">
                    <div className="flex flex-col gap-gutter-md">
                        <span className="text-label-md text-accent-sky">{t('Contact us')}</span>
                        <h1 className="font-display text-headline-md md:text-headline-lg">
                            {t("We'd like to hear from you")}
                        </h1>
                        <p className="text-body-lg text-velvet-text-muted">
                            {t('Send us your question or request, and our team will get back to you by email.')}
                        </p>
                        <div className="flex items-center gap-gutter-sm text-velvet-text-muted">
                            <Icon name="schedule" className="text-[20px] text-accent-sky" />
                            <span className="text-body-md">{t('We usually reply within one working day.')}</span>
                        </div>
                    </div>
                    <Form
                        action="/contact"
                        method="post"
                        resetOnSuccess
                        className="flex flex-col gap-gutter-md rounded-lg border border-velvet-border bg-velvet-surface p-gutter-lg"
                    >
                        {({ errors, processing }) => (
                            <>
                                <Field label={t('Name')} error={errors.name} required>
                                    <Input name="name" required />
                                </Field>
                                <div className="grid gap-gutter-md sm:grid-cols-2">
                                    <Field label={t('Email')} error={errors.email} required>
                                        <Input type="email" name="email" required />
                                    </Field>
                                    <Field label={t('Phone')} error={errors.phone} required>
                                        <Input type="tel" name="phone" required />
                                    </Field>
                                </div>
                                <Field label={t('Message')} error={errors.message} required>
                                    <Textarea name="message" rows={5} required maxLength={1000} />
                                </Field>
                                <Button type="submit" icon="send" disabled={processing}>
                                    {t('Send the message')}
                                </Button>
                            </>
                        )}
                    </Form>
                </div>
            </Section>
        </WebsiteLayout>
    );
}

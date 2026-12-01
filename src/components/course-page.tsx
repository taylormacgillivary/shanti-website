"use client"

import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { ReactNode } from "react";
import { Award, ShieldCheck } from "lucide-react";
import { ScholarshipSection } from "@/components/scholarship-section";
import { InfoPackageEmailCapture } from "@/components/info-package-email-capture";
import { YinTrainingApplication } from "@/components/yin-training-application";

interface Teacher {
    name: string;
    title: string;
    bio: string;
    image?: string;
    imagePosition?: string;
    hideFullBioLink?: boolean;
}

interface Module {
    title: string;
    duration?: string;
    content: string[];
}

interface Faq {
    question: string;
    answer: string;
}

interface Investment {
    deposit: number;
    tuition: number;
    earlyBirdTuition?: number;
    earlyBirdDate?: string;
    earlyBirdNote?: string;
    graduateTuition?: number;
    graduateEarlyBirdTuition?: number;
}

interface WhoIsThisFor {
    icon: ReactNode;
    text: string;
}

interface CoursePageProps {
    title: string;
    subtitle: string;
    waitlistAction?: ReactNode;
    dates: string;
    quote?: string;
    heroImage: string;
    imageTwo?: string;
    imageThree?: string;
    showInfoPackageCapture?: boolean;
    infoPackageTrainingType?: string;
    infoPackageDownloadHref?: string;
    infoPackageSignup?: ReactNode;
    whoIsThisFor?: WhoIsThisFor[];
    learningOutcomes?: string[];
    curriculum: Module[];
    curriculumTitle?: string;
    teachers: Teacher[];
    faqs?: Faq[];
    investment?: Investment;
    investmentDetails?: ReactNode;
    /** When set, replaces investment cards/buttons with this message (e.g. while dates are TBD). */
    investmentPlaceholder?: string;
    paymentByApplication?: boolean;
    paymentDepositLink?: string;
    paymentFullLink?: string;
    paymentDepositText?: string;
    paymentFullText?: string;
    ceCredits?: string;
    isYogaAlliance?: boolean;
    showDepositOnly?: boolean;
    useMindbodyWidgets?: boolean;
    mindbodyDepositServiceId?: string;
    mindbodyFullServiceId?: string;
    mindbodyFullRegularServiceId?: string;
    showScholarship?: boolean;
    showYinApplication?: boolean;
    applicationHref?: string;
    fullTuitionDisclaimer?: string;
    fullRegularTuitionDisclaimer?: string;
}

export function CoursePage({
    title,
    subtitle,
    waitlistAction,
    dates,
    quote,
    heroImage,
    imageTwo,
    imageThree,
    showInfoPackageCapture,
    infoPackageTrainingType,
    infoPackageDownloadHref,
    infoPackageSignup,
    whoIsThisFor,
    learningOutcomes,
    curriculum,
    curriculumTitle = "Course Details",
    teachers,
    faqs,
    investment,
    investmentDetails,
    investmentPlaceholder,
    paymentByApplication = false,
    paymentDepositLink = "#",
    paymentFullLink = "#",
    paymentDepositText = "Pay Deposit",
    paymentFullText = "Pay Full Tuition",
    ceCredits,
    isYogaAlliance,
    showDepositOnly = false,
    useMindbodyWidgets = false,
    mindbodyDepositServiceId,
    mindbodyFullServiceId,
    mindbodyFullRegularServiceId,
    showScholarship = false,
    showYinApplication = false,
    applicationHref,
    fullTuitionDisclaimer,
    fullRegularTuitionDisclaimer,
}: CoursePageProps) {
    const regularTuition = investment?.tuition.toLocaleString("en-CA");

    const renderBadges = () => {
        if (!ceCredits && !isYogaAlliance && !showYinApplication) return null;
        return (
            <div className="mt-12">
                <div className="flex flex-wrap justify-center items-center gap-4">
                    {ceCredits && (
                        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 font-semibold py-2 px-4 rounded-full">
                            <Award className="h-5 w-5" />
                            <span>{ceCredits} CE Credits</span>
                        </div>
                    )}
                    {isYogaAlliance && (
                        <div className="flex flex-col items-center gap-3">
                            <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 font-semibold py-2 px-4 rounded-full">
                                <ShieldCheck className="h-5 w-5" />
                                <span>Yoga Alliance Certified</span>
                            </div>
                            <Image 
                                src="/images-in-use/RYS-200.png" 
                                alt="Yoga Alliance RYS-200" 
                                width={120} 
                                height={80} 
                                className="object-contain"
                            />
                        </div>
                    )}
                </div>
                {waitlistAction && <div className="mt-4 text-center">{waitlistAction}</div>}
                {showYinApplication && <YinTrainingApplication />}
            </div>
        )
    }
    
    return (
        <div className="bg-stone-50 text-stone-800">
            {/* Hero Section */}
            <div className="relative h-[70vh] min-h-[500px]">
                <Image
                    src={heroImage}
                    alt={title}
                    fill
                    sizes="100vw"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
                    <div className="container mx-auto p-8 text-white">
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight !leading-tight">
                            {title}
                        </h1>
                        <p className="mt-4 text-xl sm:text-2xl max-w-2xl">
                            {subtitle}
                        </p>
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="mt-4 inline-block bg-[rgba(150,191,80,0.8)] backdrop-blur-sm text-white font-semibold py-2 px-4 rounded-lg">
                                {dates}
                            </div>
                        </div>
                        {waitlistAction && <div className="mt-3">{waitlistAction}</div>}
                        {quote &&
                            <p className="mt-4 text-lg sm:text-xl font-light italic max-w-2xl">
                                {quote}
                            </p>
                        }
                        {applicationHref && <div className="mt-6"><Button asChild size="lg" className="gradient-sage h-auto px-7 py-3 text-white"><a href={applicationHref}>Apply for the 200-Hour Training</a></Button><p className="mt-2 text-sm text-white/90">Tell us about your practice and what you hope to learn.</p></div>}
                    </div>
                </div>
            </div>

            {whoIsThisFor && whoIsThisFor.length > 0 && (
                <section className="py-16 sm:py-24">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
                                Is This Transformational Journey For You?
                            </h2>
                            <p className="mt-4 text-lg text-stone-600 max-w-3xl mx-auto">This program is for the person ready to make lasting change in their personal life. If any of these things are calling to you, keep reading.</p>
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {whoIsThisFor.map((item, index) => (
                                <div key={index} className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow flex items-start space-x-4">
                                    <div className="flex-shrink-0">{item.icon}</div>
                                    <p className="text-stone-700">{item.text}</p>
                                </div>
                            ))}
                        </div>
                        {applicationHref && <div className="mx-auto mt-12 max-w-2xl rounded-2xl border border-sage-green/30 bg-white p-8 text-center"><h3 className="text-2xl font-bold">Begin your next chapter.</h3><p className="mt-3 leading-relaxed text-stone-600">Tell us a little about yourself and your interest in the training. No payment is needed to apply.</p><Button asChild size="lg" className="gradient-sage mt-6 h-auto px-7 py-3 text-white"><a href={applicationHref}>Start Your Application</a></Button></div>}
                        {showInfoPackageCapture && (
                            <div className="mt-16 max-w-2xl mx-auto">
                                <div className="bg-gradient-to-br from-stone-100 to-stone-50 border border-stone-200 rounded-2xl p-8 shadow-lg">
                                    <div className="text-center mb-6">
                                        <h3 className="text-2xl font-bold text-stone-900 mb-2">
                                            Ready to Learn More?
                                        </h3>
                                        <p className="text-lg text-stone-700">
                                            {infoPackageDownloadHref
                                                ? "Explore the full training schedule, curriculum, tuition and payment options."
                                                : "Get the complete info package delivered to your inbox:"}
                                        </p>
                                    </div>
                                    {infoPackageSignup ?? (infoPackageDownloadHref ? (
                                        <Button asChild size="lg" className="w-full h-auto min-h-11 py-3 whitespace-normal text-center gradient-sage hover:opacity-90 text-white">
                                            <a href={infoPackageDownloadHref} download>Download the Info Package (PDF)</a>
                                        </Button>
                                    ) : <InfoPackageEmailCapture
                                        trainingType={infoPackageTrainingType}
                                        buttonText="Send Me the Info Package"
                                    />)}
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {imageTwo && (
                <div className="h-[40vh] min-h-[300px] w-full">
                     <Image
                        src={imageTwo}
                        alt={title}
                        width={1800}
                        height={600}
                        className="w-full h-full object-cover object-[center_52%]"
                    />
                </div>
            )}

            {learningOutcomes && learningOutcomes.length > 0 && (
                <section className="py-16 sm:py-24">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
                                Learning Outcomes
                            </h2>
                            <p className="mt-4 text-lg text-stone-600 max-w-3xl mx-auto">Upon completing this training, you will have gained the following skills and knowledge.</p>
                        </div>
                        <div className="grid md:grid-cols-2 gap-8">
                            {learningOutcomes.map((item, index) => (
                                <div key={index} className="flex items-start space-x-4">
                                     <div className="flex-shrink-0 text-sage-green mt-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M20 6 9 17l-5-5"></path></svg>
                                    </div>
                                    <p className="text-stone-700 text-lg">{item}</p>
                                </div>
                            ))}
                        </div>
                        {renderBadges()}
                    </div>
                </section>
            )}

            {/* Curriculum Section */}
            <section className="py-16 sm:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
                            {curriculumTitle}
                        </h2>
                        <p className="mt-4 text-lg text-stone-600 max-w-3xl mx-auto">This training covers a wide range of topics to deepen your understanding and practice.</p>
                    </div>
                    <Accordion type="single" collapsible className="w-full">
                        {curriculum.map((module, index) => (
                            <AccordionItem key={index} value={`item-${index}`} className="border-b-2 border-stone-200">
                                <AccordionTrigger className="text-xl sm:text-2xl font-semibold text-stone-800 hover:text-sage-green py-6 text-left">
                                    <div className="flex items-center space-x-4">
                                        <span className="text-sage-green font-bold">{`0${index + 1}`}</span>
                                        <span>{module.title}</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="pt-4 pb-8 text-base text-stone-700">
                                    <ul className="list-disc list-inside space-y-3 pl-4">
                                        {module.content.map((item, i) => (
                                            <li key={i}>{item}</li>
                                        ))}
                                    </ul>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                    {(!learningOutcomes || learningOutcomes.length === 0) && renderBadges()}
                </div>
            </section>

            {imageThree && (
                <div className="h-[40vh] min-h-[300px] w-full">
                     <Image
                        src={imageThree}
                        alt={title}
                        width={1800}
                        height={600}
                        className="w-full h-full object-cover object-[center_80%]"
                    />
                </div>
            )}

            {/* Teachers Section */}
            <section className="pb-24 pt-16 sm:pt-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">Meet Your Teachers</h2>
                    </div>
                    <div className="grid md:grid-cols-2 gap-x-12 gap-y-8 items-start">
                        {teachers.map((teacher, index) => {
                            // Create a URL-friendly slug from the teacher's name
                            const teacherSlug = teacher.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
                            
                            return (
                                <div key={index} className="flex flex-col sm:flex-row items-start gap-6">
                                    {teacher.image && (
                                        <div className="flex-shrink-0 relative w-[150px] h-[150px]">
                                            <Image 
                                                src={teacher.image} 
                                                alt={teacher.name} 
                                                fill 
                                                sizes="150px" 
                                                className="rounded-full object-cover" 
                                                style={teacher.imagePosition ? { objectPosition: teacher.imagePosition } : undefined}
                                            />
                                        </div>
                                    )}
                                    <div className="flex-grow">
                                        <h3 className="text-2xl font-bold">{teacher.name}</h3>
                                        <p className="text-sage-green font-semibold mb-2 whitespace-pre-line">{teacher.title}</p>
                                        <Accordion type="single" collapsible>
                                            <AccordionItem value="item-1" className="border-none">
                                                <AccordionTrigger className="text-stone-600 hover:no-underline justify-start gap-2 py-1 [&[data-state=open]>svg]:rotate-180">
                                                    Read bio
                                                </AccordionTrigger>
                                                <AccordionContent className="text-stone-600">
                                                    {teacher.bio}
                                                    {!teacher.hideFullBioLink && (
                                                        <div className="mt-3">
                                                            <Link 
                                                                href={`/teachers#${teacherSlug}`} 
                                                                target="_blank" 
                                                                rel="noopener noreferrer"
                                                                className="text-sage-green hover:text-sage-green/80 underline text-sm font-medium"
                                                            >
                                                                Read full bio
                                                            </Link>
                                                        </div>
                                                    )}
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Investment Section */}
            <section className="bg-white py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">Investment</h2>
                    </div>
                    {investmentPlaceholder ? (
                        <div className="max-w-2xl mx-auto text-center">
                            <p className="text-lg sm:text-xl text-stone-700 leading-relaxed">
                                {investmentPlaceholder}
                            </p>
                        </div>
                    ) : investment && paymentByApplication ? (
                        <div className="mx-auto max-w-4xl">
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="rounded-lg bg-stone-100 p-6 text-center">
                                    <h3 className="text-lg font-semibold">Early Bird Tuition</h3>
                                    <p className="my-2 text-4xl font-bold text-sage-green">${investment.earlyBirdTuition?.toLocaleString("en-CA")}</p>
                                    <p className="text-sm text-stone-600">Early bird pricing until {investment.earlyBirdDate}.</p>
                                </div>
                                <div className="rounded-lg bg-stone-100 p-6 text-center">
                                    <h3 className="text-lg font-semibold">Regular Tuition</h3>
                                    <p className="my-2 text-4xl font-bold text-sage-green">${regularTuition}</p>
                                </div>
                                <div className="rounded-lg bg-stone-100 p-6 text-center">
                                    <h3 className="text-lg font-semibold">Deposit</h3>
                                    <p className="my-2 text-4xl font-bold text-sage-green">${investment.deposit.toLocaleString("en-CA")}</p>
                                    <p className="text-sm text-stone-600">Accepted applicants receive a deposit link by email to reserve their spot.</p>
                                </div>
                            </div>
                            {applicationHref && (
                                <div className="mt-6 text-center">
                                    <Button asChild size="lg" className="gradient-sage text-white">
                                        <a href={applicationHref}>Apply for the 200-Hour Training</a>
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : investment && showDepositOnly ? (
                        <div className="flex justify-center">
                            <div className="w-full max-w-md p-8 bg-stone-100 rounded-lg shadow-lg text-center">
                                <h3 className="text-2xl font-bold">Total Cost</h3>
                                <p className="text-5xl font-extrabold text-sage-green my-4">
                                    ${investment.earlyBirdTuition ? investment.earlyBirdTuition : investment.tuition}
                                </p>
                                {investment.earlyBirdNote &&
                                    <p className="text-stone-600 mb-4">
                                        {investment.earlyBirdNote}
                                    </p>
                                }
                                {!investment.earlyBirdNote && investment.earlyBirdTuition && investment.earlyBirdDate && 
                                    <p className="text-stone-600 mb-4">
                                        Early bird pricing until {investment.earlyBirdDate}. Regular price ${investment.tuition}.
                                    </p>
                                }
                                {!investment.earlyBirdNote && investment.earlyBirdTuition && !investment.earlyBirdDate && 
                                    <p className="text-stone-600 mb-4">
                                        Early bird pricing. Regular price ${investment.tuition}.
                                    </p>
                                }
                                {investment.graduateTuition &&
                                    <p className="text-stone-600 mb-4 text-sm">
                                        <strong>Shanti Grad Price:</strong> ${investment.graduateEarlyBirdTuition ? `${investment.graduateEarlyBirdTuition} early bird, $${investment.graduateTuition} regular price` : investment.graduateTuition}
                                    </p>
                                }
                                {paymentDepositLink === "#" && paymentDepositText && paymentDepositText.toLowerCase().includes("not") && 
                                    <p className="text-stone-600 mb-4 text-base font-semibold">
                                        Registration is not yet open.
                                    </p>
                                }
                                <div className="border-t border-stone-300 pt-4 mb-4">
                                    <h4 className="text-lg font-semibold mb-2">{waitlistAction ? "Deposit" : "Pay Deposit Now"}</h4>
                                    <p className="text-3xl font-bold text-sage-green">${investment.deposit}</p>
                                </div>
                                {waitlistAction ? (
                                    <Button disabled size="lg" className="mt-6 w-full bg-stone-200 text-stone-600 disabled:opacity-100">
                                        {paymentDepositText} (training full)
                                    </Button>
                                ) : useMindbodyWidgets && mindbodyDepositServiceId ? (
                                    <div 
                                        className="mt-6 w-full"
                                        dangerouslySetInnerHTML={{
                                            __html: `<healcode-widget data-version="0.2" data-link-class="healcode-pricing-option-text-link w-full gradient-sage text-white inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-11 px-8 cursor-pointer" data-site-id="1889" data-mb-site-id="11233" data-service-id="${mindbodyDepositServiceId}" data-bw-identity-site="true" data-type="pricing-link" data-inner-html="${paymentDepositText}"></healcode-widget>`
                                        }}
                                    />
                                ) : (
                                    <Button asChild size="lg" className="mt-6 w-full gradient-sage hover:opacity-90 text-white">
                                        <Link href={paymentDepositLink}>{paymentDepositText}</Link>
                                    </Button>
                                )}
                            </div>
                        </div>
                    ) : investment ? (
                    <div className="flex flex-col md:flex-row justify-center items-stretch gap-8">
                         <div className="w-full md:w-1/3 p-8 bg-stone-100 rounded-lg shadow-lg text-center flex flex-col">
                             <h3 className="text-2xl font-bold">Deposit</h3>
                             <p className="text-5xl font-extrabold text-sage-green my-4">${investment.deposit}</p>
                             <p className="text-stone-600">Secure your spot in the training.</p>
                             <div className="mt-auto pt-6">
                                 {useMindbodyWidgets && mindbodyDepositServiceId ? (
                                    <div 
                                        className="w-full"
                                        dangerouslySetInnerHTML={{
                                            __html: `<healcode-widget data-version="0.2" data-link-class="healcode-pricing-option-text-link w-full gradient-sage text-white inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-11 px-8 cursor-pointer" data-site-id="1889" data-mb-site-id="11233" data-service-id="${mindbodyDepositServiceId}" data-bw-identity-site="true" data-type="pricing-link" data-inner-html="${paymentDepositText}"></healcode-widget>`
                                        }}
                                    />
                                 ) : (
                                    <Button asChild size="lg" className="w-full gradient-sage hover:opacity-90 text-white">
                                        <Link href={paymentDepositLink}>{paymentDepositText}</Link>
                                    </Button>
                                 )}
                                 {fullTuitionDisclaimer && (
                                    <p className="mt-4 text-sm invisible" aria-hidden="true">{fullTuitionDisclaimer}</p>
                                 )}
                             </div>
                         </div>
                         <div className="w-full md:w-1/3 p-8 bg-stone-100 rounded-lg shadow-lg text-center flex flex-col">
                             <h3 className="text-2xl font-bold">{mindbodyFullRegularServiceId ? "Early Bird Tuition" : "Full Tuition"}</h3>
                             <p className="text-5xl font-extrabold text-sage-green my-4">
                                 ${investment.earlyBirdTuition ? investment.earlyBirdTuition : investment.tuition}
                             </p>
                             {investment.earlyBirdTuition && investment.earlyBirdDate && 
                                <p className="text-stone-600">
                                    Early bird pricing until {investment.earlyBirdDate}. <strong>Regular price ${regularTuition}</strong>.
                                </p>
                             }
                             {investment.earlyBirdTuition && !investment.earlyBirdDate && 
                                <p className="text-stone-600">
                                    Early bird pricing. <strong>Regular price ${regularTuition}</strong>.
                                </p>
                             }
                             {investment.graduateTuition &&
                                <p className="text-stone-600 mt-2 text-sm">
                                    <strong>Shanti Grad Price:</strong> ${investment.graduateEarlyBirdTuition ? `${investment.graduateEarlyBirdTuition} early bird, $${investment.graduateTuition} regular price` : investment.graduateTuition}
                                </p>
                             }
                             <div className="mt-auto pt-6">
                                 {useMindbodyWidgets && mindbodyFullServiceId ? (
                                    <div 
                                        className="w-full"
                                        dangerouslySetInnerHTML={{
                                            __html: `<healcode-widget data-version="0.2" data-link-class="healcode-pricing-option-text-link w-full gradient-sage text-white inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-11 px-8 cursor-pointer" data-site-id="1889" data-mb-site-id="11233" data-service-id="${mindbodyFullServiceId}" data-bw-identity-site="true" data-type="pricing-link" data-inner-html="${paymentFullText}"></healcode-widget>`
                                        }}
                                    />
                                 ) : (
                                    <Button asChild size="lg" className="w-full gradient-sage hover:opacity-90 text-white">
                                        <Link href={paymentFullLink}>{paymentFullText}</Link>
                                    </Button>
                                 )}
                                 {fullTuitionDisclaimer && (
                                    <p className="mt-4 text-sm text-stone-600 italic">{fullTuitionDisclaimer}</p>
                                 )}
                             </div>
                         </div>
                         {mindbodyFullRegularServiceId && (
                         <div className="w-full md:w-1/3 p-8 bg-stone-100 rounded-lg shadow-lg text-center flex flex-col">
                             <h3 className="text-2xl font-bold">Full Tuition</h3>
                             <p className="text-5xl font-extrabold text-sage-green my-4">
                                 ${regularTuition}
                             </p>
                             <p className="text-stone-600">
                                 Use this link if you signed up after {investment.earlyBirdDate || "the early bird date"}.
                             </p>
                             <div className="mt-auto pt-6">
                                 {useMindbodyWidgets ? (
                                    <div 
                                        className="w-full"
                                        dangerouslySetInnerHTML={{
                                            __html: `<healcode-widget data-version="0.2" data-link-class="healcode-pricing-option-text-link w-full gradient-sage text-white inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-11 px-8 cursor-pointer" data-site-id="1889" data-mb-site-id="11233" data-service-id="${mindbodyFullRegularServiceId}" data-bw-identity-site="true" data-type="pricing-link" data-inner-html="${paymentFullText}"></healcode-widget>`
                                        }}
                                    />
                                 ) : (
                                    <Button asChild size="lg" className="w-full gradient-sage hover:opacity-90 text-white">
                                        <Link href={paymentFullLink}>{paymentFullText}</Link>
                                    </Button>
                                 )}
                                 {fullRegularTuitionDisclaimer && (
                                    <p className="mt-4 text-sm text-stone-600 italic">{fullRegularTuitionDisclaimer}</p>
                                 )}
                                 {!fullRegularTuitionDisclaimer && fullTuitionDisclaimer && (
                                    <p className="mt-4 text-sm invisible" aria-hidden="true">{fullTuitionDisclaimer}</p>
                                 )}
                             </div>
                         </div>
                         )}
                    </div>
                    ) : null}
                    {waitlistAction && <div className="mt-6 text-center">{waitlistAction}</div>}
                    {!investmentPlaceholder && investmentDetails && (
                        <div className="max-w-3xl mx-auto mt-12 p-6 sm:p-8 bg-stone-50 rounded-lg text-stone-700 leading-relaxed">
                            {investmentDetails}
                        </div>
                    )}
                    {!investmentPlaceholder && (
                    <div className="text-center mt-8 text-stone-600">
                        {showDepositOnly ? (
                            <>
                                <p className="font-semibold mb-2"><strong>Please Note</strong> - When you pay your deposit, your payment info will be stored and we will automatically process the remaining cost of the training two weeks prior to the start of training.</p>
                                <p>The deposit is not refundable. If you would like to pay the balance owed for the training prior to two weeks in advance, please <a href="mailto:stephanie@shantihotyoga.ca?subject=Early Payment" className="text-sage-green hover:text-sage-green/80 underline">contact us</a>.</p>
                            </>
                        ) : (
                            <>
                        <p>The deposit is not refundable. Refunds (excluding the deposit amount) are available up to 30 days prior to the beginning of training.</p>
                        <p>{paymentByApplication
                            ? "Full payment is due 30 days before training begins."
                            : "Full payment is due and will be processed 30 days before training begins."}</p>
                            </>
                        )}
                    </div>
                    )}
                    
                    {showInfoPackageCapture && (
                        <div className="mt-12 max-w-2xl mx-auto">
                            <div className="bg-gradient-to-br from-stone-100 to-stone-50 border border-stone-200 rounded-2xl p-8 shadow-lg">
                                <div className="text-center mb-6">
                                    <h3 className="text-2xl font-bold text-stone-900 mb-2">
                                        Want More Details?
                                    </h3>
                                    <p className="text-lg text-stone-700">
                                        {infoPackageDownloadHref
                                            ? "Explore the full training schedule, curriculum, tuition and payment options."
                                            : "Get the complete info package delivered to your inbox:"}
                                    </p>
                                </div>
                                {infoPackageSignup ?? (infoPackageDownloadHref ? (
                                    <Button asChild size="lg" className="w-full h-auto min-h-11 py-3 whitespace-normal text-center gradient-sage hover:opacity-90 text-white">
                                        <a href={infoPackageDownloadHref} download>Download the Info Package (PDF)</a>
                                    </Button>
                                ) : <InfoPackageEmailCapture
                                    trainingType={infoPackageTrainingType}
                                    buttonText="Send Me the Info Package"
                                />)}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {showScholarship && <ScholarshipSection />}

            {faqs && faqs.length > 0 && (
                <section className="pb-24 pt-12">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">Frequently Asked Questions</h2>
                        </div>
                        <Accordion type="single" collapsible className="w-full">
                            {faqs.map((faq, index) => (
                                <AccordionItem key={index} value={`item-${index}`} className="border-b-2 border-stone-200">
                                    <AccordionTrigger className="text-xl font-semibold text-stone-800 hover:text-sage-green py-5 text-left">
                                        {faq.question}
                                    </AccordionTrigger>
                                    <AccordionContent className="pt-2 pb-6 text-base text-stone-700">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </section>
            )}
            
            {/* Load HealCode script if using Mindbody widgets */}
            {useMindbodyWidgets && !investmentPlaceholder && (
                <Script
                    src="https://widgets.mindbodyonline.com/javascripts/healcode.js"
                    strategy="afterInteractive"
                    onLoad={() => {
                        console.log('HealCode script loaded successfully for course page')
                    }}
                    onError={(e) => {
                        console.error('Failed to load HealCode script for course page:', e)
                    }}
                />
            )}
        </div>
    );
}

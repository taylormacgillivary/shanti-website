import Image from "next/image";
import { Button } from "@/components/ui/button";
import { GIFT_CARD_CHECKOUT_URL } from "@/config/site";

export function GiftCardSection() {
  return (
    <section className="relative isolate flex min-h-[400px] items-center justify-center py-14 text-white">
      <Image
        src="/images-in-use/08.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 -z-10 object-cover"
      />
      <div className="absolute inset-0 bg-black/60 -z-10" />
      <div className="container relative z-10 mx-auto px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            Give the Gift of Yoga
          </h1>
          <p className="mt-6 text-lg md:text-xl max-w-2xl mx-auto">
            Choose any amount for class passes, memberships, and workshops at all three Shanti studios.
          </p>
          <div className="mt-8">
            <Button asChild className="h-12 rounded-full bg-white px-8 text-base text-[#20362d] hover:bg-[#e9efdf]">
              <a href={GIFT_CARD_CHECKOUT_URL} target="_blank" rel="noopener noreferrer">
                Purchase Gift Card
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}


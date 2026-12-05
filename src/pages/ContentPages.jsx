
import {
  MapPin,
  Phone,
  Mail,
  Clock
} from 'lucide-react';

import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

import PageHero from '../components/common/PageHero';
import Button from '../components/common/Button';

import { submitContactMessage } from '../services/bookingService';
import { getGallery } from '../data/rooms';

// ==================================================
// ABOUT PAGE
// ==================================================

export function About() {
  const values = [
    {
      title: 'A warm welcome',
      description: 'Personal, attentive service.'
    },
    {
      title: 'A local point of view',
      description: 'A little Bengal in every detail.'
    },
    {
      title: 'Modern comfort',
      description: 'Everything you need to feel at ease.'
    }
  ];

  return (
    <>
      <PageHero
        title="Our Story"
        subtitle="A Kolkata address inspired by the warmth of Bengali homes and the city's enduring character."
        image="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="section-wrap">
        <div className="
          mx-auto grid max-w-6xl
          gap-12 px-6
          md:grid-cols-2 md:items-center
        ">
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85"
            className="h-[440px] w-full object-cover"
            alt="Warm heritage-inspired hotel interior"
            loading="lazy"
          />

          <div>
            <p className="eyebrow text-gold">
              A SENSE OF BELONGING
            </p>

            <h2 className="section-title">
              Rooted in Bengal.
              <br />
              <em>Made for today.</em>
            </h2>

            <p className="mt-6 text-sm leading-8 text-stone-600">
              The Rajbari is a hotel concept shaped by the things
              we love about Kolkata: gracious old homes,
              conversations over a cup of cha, thoughtful food
              and a welcome that feels genuine.
            </p>

            <p className="mt-4 text-sm leading-8 text-stone-600">
              We pair that familiar warmth with clean, comfortable
              rooms, attentive service and the practical details
              today's traveller expects.
            </p>

            <Button to="/rooms" className="mt-7">
              Explore our rooms
            </Button>
          </div>
        </div>
      </section>

      <section className="bg-cream py-16">
        <div className="
          mx-auto grid max-w-5xl
          gap-8 px-6 text-center
          md:grid-cols-3
        ">
          {values.map((item) => (
            <div key={item.title}>
              <h3 className="font-display text-2xl">
                {item.title}
              </h3>

              <p className="mt-2 text-sm text-stone-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

// ==================================================
// GALLERY PAGE
// ==================================================

export function Gallery() {
  const pics = getGallery();

  return (
    <>
      <PageHero
        title="A glimpse inside"
        subtitle="Spaces, textures and small details that make a stay feel special."
      />

      <section className="section-wrap bg-cream">
        <div className="
          mx-auto grid max-w-7xl
          grid-cols-1 gap-4 px-6
          sm:grid-cols-2 md:grid-cols-3
          lg:px-10
        ">
          {pics.map((picture) => (
            <figure
              key={picture.id}
              className="group overflow-hidden bg-white"
            >
              <div className="overflow-hidden">
                <img
                  loading="lazy"
                  className="
                    h-80 w-full object-cover
                    transition duration-700
                    group-hover:scale-105
                  "
                  src={picture.url}
                  alt={picture.title}
                />
              </div>

              <figcaption className="
                px-4 py-3 text-xs
                tracking-wide text-stone-600
              ">
                {picture.title}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}

// ==================================================
// RESTAURANT PAGE
// ==================================================

export function Restaurant() {
  const favourites = [
    {
      title: 'Kolkata breakfast',
      description: 'Luchi, alur dom, seasonal fruit and chai.'
    },
    {
      title: 'Bengali classics',
      description: 'A rotating selection of regional favourites.'
    },
    {
      title: 'Evening adda',
      description: 'Tea, snacks and unhurried conversation.'
    }
  ];

  return (
    <>
      <PageHero
        title="Dining at The Rajbari"
        subtitle="Familiar Bengali flavours, much-loved Indian classics and a table set with care."
        image="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="section-wrap">
        <div className="
          mx-auto grid max-w-6xl
          gap-12 px-6
          md:grid-cols-2 md:items-center
        ">
          <div>
            <p className="eyebrow text-gold">
              THE RAJBARI TABLE
            </p>

            <h2 className="section-title">
              A taste of Bengal.
              <br />
              <em>A reason to linger.</em>
            </h2>

            <p className="mt-6 text-sm leading-8 text-stone-600">
              Start the day with luchi and alur dom, enjoy a
              comforting thali at lunch or settle in for a
              leisurely dinner. Our sample dining concept
              celebrates regional favourites alongside familiar
              Indian and international choices.
            </p>

            <div className="mt-7 space-y-3 text-sm text-stone-600">
              <p>
                <strong>Breakfast</strong> · 7:00 am – 10:30 am
              </p>

              <p>
                <strong>Lunch</strong> · 12:30 pm – 3:00 pm
              </p>

              <p>
                <strong>Dinner</strong> · 7:00 pm – 10:30 pm
              </p>

              <p>
                <strong>Dress code</strong> · Smart casual
              </p>
            </div>

            <Button to="/contact" className="mt-8">
              Enquire about dining
            </Button>
          </div>

          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85"
            alt="Warm restaurant dining room"
            className="h-[470px] w-full object-cover"
            loading="lazy"
          />
        </div>

        <div className="
          mx-auto mt-16 max-w-6xl
          border-t border-stone-200
          px-6 pt-12
        ">
          <p className="eyebrow text-gold">
            A FEW FAVOURITES
          </p>

          <div className="mt-7 grid gap-6 sm:grid-cols-3">
            {favourites.map((item) => (
              <div
                key={item.title}
                className="bg-cream p-6"
              >
                <h3 className="font-display text-xl">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-stone-500">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

// ==================================================
// FACILITIES & SERVICES PAGE
// ==================================================

export function Facilities() {
  const items = [
    {
      title: 'Wellness & Spa',
      description:
        'A quiet place to unwind after a day in the city.',
      image:
        'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=85'
    },
    {
      title: 'Swimming Pool',
      description:
        'A refreshing pause during your stay.',
      image:
        'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1000&q=85'
    },
    {
      title: 'Fitness Centre',
      description:
        'A practical space for your daily fitness routine.',
      image:
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85'
    },
    {
      title: 'Restaurant & Dining',
      description:
        'Enjoy Bengali favourites and familiar dishes.',
      image:
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85'
    },
    {
      title: 'Meetings & Occasions',
      description:
        'Comfortable spaces for meetings and intimate gatherings.',
      image:
        'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1000&q=85'
    },
    {
      title: 'Concierge & Travel Desk',
      description:
        'Local guidance for exploring Kolkata and arranging transport.',
      image:
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85'
    }
  ];

  return (
    <>
      <PageHero
        title="Facilities & Services"
        subtitle="The everyday essentials, with a few thoughtful extras."
        image="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85"
      />

      <section className="section-wrap bg-cream">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">

          <div className="mb-12 max-w-2xl">
            <p className="eyebrow text-gold">
              THE RAJBARI EXPERIENCE
            </p>

            <h2 className="section-title mt-3">
              Comfort in every <em>detail.</em>
            </h2>

            <p className="mt-5 text-sm leading-8 text-stone-600">
              From relaxing spaces to everyday conveniences,
              discover the facilities designed to make your
              stay comfortable and memorable.
            </p>
          </div>

          <div className="
            grid gap-7
            sm:grid-cols-2 lg:grid-cols-3
          ">
            {items.map((item) => (
              <article
                key={item.title}
                className="
                  group overflow-hidden
                  border border-[#e8dfd2]
                  bg-[#fffdfa]
                  transition-colors duration-300
                  hover:border-[#c5a77f]
                "
              >
                <div className="overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="
                      h-64 w-full object-cover
                      transition-transform duration-700
                      group-hover:scale-105
                    "
                  />
                </div>

                <div className="p-6">
                  <h3 className="
                    font-display text-2xl
                    text-[#292820]
                  ">
                    {item.title}
                  </h3>

                  <p className="
                    mt-3 text-sm leading-7
                    text-stone-500
                  ">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <p className="
            mt-10 text-xs leading-6
            text-stone-400
          ">
            Facilities shown are illustrative website content.
            Please confirm actual availability with the hotel
            before publishing.
          </p>

        </div>
      </section>
    </>
  );
}

// ==================================================
// CONTACT PAGE
// ==================================================

export function Contact() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm();

  const submit = async (data) => {
    try {
      const result = await submitContactMessage(data);

      toast.success(
        result.demo
          ? 'Enquiry saved in demo mode.'
          : 'Your enquiry has been sent.'
      );

      reset();
    } catch (error) {
      toast.error(
        error.message || 'Could not send message'
      );
    }
  };

  return (
    <>
      <PageHero
        title="Get in Touch"
        subtitle="Planning a visit to Kolkata? We would be happy to help."
      />

      <section className="section-wrap bg-cream">
        <div className="
          mx-auto grid max-w-6xl
          gap-10 px-6
          lg:grid-cols-[.8fr_1.2fr]
        ">

          {/* CONTACT INFORMATION */}

          <div className="bg-ink p-8 text-white">
            <p className="eyebrow text-[#e2c49b]">
              WE ARE HERE TO HELP
            </p>

            <h2 className="mt-4 font-display text-3xl">
              Let's plan your stay.
            </h2>

            <div className="
              mt-10 space-y-7
              text-sm text-white/70
            ">
              <p className="flex gap-4">
                <MapPin className="shrink-0 text-[#e2c49b]" />
                Central Kolkata, West Bengal, India
              </p>

              <p className="flex flex-wrap gap-4">
                <Phone className="shrink-0 text-[#e2c49b]" />
                +91 33 4000 1200
                <span className="text-xs text-white/40">
                  (demo contact)
                </span>
              </p>

              <p className="flex gap-4">
                <Mail className="shrink-0 text-[#e2c49b]" />
                stay@therajbari.example
              </p>

              <p className="flex gap-4">
                <Clock className="shrink-0 text-[#e2c49b]" />
                Reception · 24 hours
              </p>
            </div>

            <p className="
              mt-8 text-[10px] leading-5
              text-white/40
            ">
              This is a fictional hotel concept for demonstration.
              Replace contact details with the hotel's verified
              information.
            </p>
          </div>

          {/* CONTACT FORM */}

          <form
            onSubmit={handleSubmit(submit)}
            className="bg-[#fffdfa] p-8 md:p-10"
          >
            <p className="eyebrow text-gold">
              SEND AN ENQUIRY
            </p>

            <div className="
              mt-7 grid gap-5
              sm:grid-cols-2
            ">

              {/* NAME */}

              <label className="field-label">
                Full name

                <input
                  className="field-input"
                  {...register('name', {
                    required: 'Name is required'
                  })}
                />

                {errors.name && (
                  <span className="error-text">
                    {errors.name.message}
                  </span>
                )}
              </label>

              {/* EMAIL */}

              <label className="field-label">
                Email address

                <input
                  type="email"
                  className="field-input"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^\S+@\S+\.\S+$/,
                      message: 'Enter a valid email'
                    }
                  })}
                />

                {errors.email && (
                  <span className="error-text">
                    {errors.email.message}
                  </span>
                )}
              </label>

              {/* PHONE */}

              <label className="field-label sm:col-span-2">
                Mobile number

                <input
                  type="tel"
                  className="field-input"
                  placeholder="+91 98765 43210"
                  {...register('phone', {
                    required: 'Phone number is required',
                    pattern: {
                      value: /^(?:\+91[- ]?)?[6-9]\d{9}$/,
                      message: 'Enter a valid Indian mobile number'
                    }
                  })}
                />

                {errors.phone && (
                  <span className="error-text">
                    {errors.phone.message}
                  </span>
                )}
              </label>

              {/* MESSAGE */}

              <label className="field-label sm:col-span-2">
                Message

                <textarea
                  rows="5"
                  className="field-input"
                  {...register('message', {
                    required: 'Please enter a message',
                    minLength: {
                      value: 10,
                      message: 'Please add a little more detail'
                    }
                  })}
                />

                {errors.message && (
                  <span className="error-text">
                    {errors.message.message}
                  </span>
                )}
              </label>

            </div>

            <button
              type="submit"
              className="
                mt-7 bg-gold px-8 py-4
                text-xs font-bold uppercase
                tracking-widest text-ink
                transition-colors hover:bg-[#c19a67]
              "
            >
              Send enquiry
            </button>

            <p className="
              mt-3 text-[10px]
              text-stone-400
            ">
              Without Supabase, this enquiry is stored only
              in this browser's demo data.
            </p>
          </form>

        </div>
      </section>
    </>
  );
}

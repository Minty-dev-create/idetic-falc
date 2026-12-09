
// Chatbot Idetic FALC disponible sur chaque page

(function () {
  'use strict';

  var root = document.getElementById('idf-chatbot');
  if (!root) { return; }

  // Configuration
  var CONTACT_URL = root.getAttribute('data-contact-url') || '/contact';

  // Coordonnées de Jean-François Ferraille
  var CONTACT = {
    phone: '',
    email: ''
  };

  // Liste des références d'Idetic FALC
  var PARTNERS = [
    'Défenseur des droits',
    'AMICEP',
    'Agence française de développement',
    'ABREJ',
    'PEP',
    'Conseil supérieur de l’audiovisuel',
    'Groupe 3F',
    'Action Logement',
    'ADPI 07',
    'Bouygues Telecom',
    'Ville de Paris',
    'Ville de Courbevoie'
  ];

  var WELCOME = 'Bonjour et bienvenue chez Idetic FALC. Je suis votre assistant virtuel. ' +
    'Je peux vous renseigner sur nos formations, nos prestations et nos services. ' +
    'Que souhaitez-vous savoir ?';

  // Questions et réponses

  var CATEGORIES = [
    {
      id: 'formations',
      label: 'Les formations',
      questions: [
        {
          label: 'Quelles formations proposez-vous ?',
          answer: {
            paragraphs: [
              'Idetic propose des formations pour apprendre à communiquer avec un public en utilisant les principes du FALC et à rendre ses contenus plus accessibles.'
            ]
          }
        },
        {
          label: 'Peut-on suivre les formations en ligne ?',
          answer: {
            paragraphs: [
              'Non, les formations ne sont pas proposées en ligne.'
            ]
          }
        },
        {
          label: 'À qui s’adressent les formations ?',
          answer: {
            paragraphs: [
              'Les formations s’adressent aux particuliers et aux professionnels qui souhaitent améliorer leur communication et rendre leurs contenus plus accessibles à tous.'
            ]
          }
        }
      ]
    },

    {
      id: 'transcription',
      label: 'Transcription et adaptation de documents',
      questions: [
        {
          label: 'Comment se déroule une transcription en FALC ?',
          answer: {
            paragraphs: [
              'La transcription est réalisée par des membres experts de l’équipe. Après une première prise de contact avec Jean-François Ferraille, votre demande est étudiée et vous êtes mis en relation avec la personne de l’équipe qui pourra prendre en charge votre document.'
            ]
          }
        },
        {
          label: 'Quels types de documents pouvez-vous adapter ?',
          answer: {
            paragraphs: [
              'L’équipe peut travailler sur différents types de documents contenant du texte afin de les rendre plus faciles à lire et à comprendre.'
            ]
          }
        },
        {
          label: 'Combien de temps faut-il pour adapter un document ?',
          answer: {
            paragraphs: [
              'Le délai dépend de la nature et de la longueur du document. Il peut varier de quelques jours à plusieurs semaines. Cette information reste à confirmer par l’équipe.'
            ]
          }
        },
        {
          label: 'Comment demander une transcription ou un devis ?',
          answer: {
            paragraphs: [
              'Vous pouvez contacter l’équipe via le formulaire de contact du site afin de présenter votre document et votre besoin.'
            ],
            contactLink: true
          }
        }
      ]
    },

    {
      id: 'partenaires',
      label: 'Nos références',
      questions: [
        {
          label: 'Quelles sont vos références ?',
          answer: {
            paragraphs: [
              'Voici quelques-unes des références et collaborations d’Idetic FALC :'
            ],
            list: PARTNERS
          }
        },
        {
          label: 'Comment devenir partenaire ?',
          answer: {
            paragraphs: [
              'Pour toute demande de partenariat, vous pouvez contacter directement notre équipe via le formulaire de contact.'
            ],
            contactLink: true
          }
        }
      ]
    },

    {
      id: 'prestations',
      label: 'Nos prestations',
      questions: [
        {
          label: 'Quels sont vos services ?',
          answer: {
            paragraphs: [
              'Idetic propose des formations au FALC ainsi que des prestations de transcription et d’adaptation de documents.'
            ]
          }
        }
      ]
    },

    {
      id: 'contact',
      label: 'Contact et devis',
      questions: [
        {
          label: 'Comment contacter l’équipe ou demander un devis ?',
          answer: {
            paragraphs: [
              'Pour toute question, demande de devis ou prise de rendez-vous, vous pouvez contacter Jean-François Ferraille par téléphone ou par e-mail, ou utiliser le formulaire de contact disponible sur notre site.'
            ],
            contactDetails: true,
            contactLink: true
          }
        }
      ]
    }
  ];

  // Éléments du DOM

  var launcher = root.querySelector('.idf-chatbot__launcher');
  var panel = root.querySelector('.idf-chatbot__panel');
  var log = root.querySelector('.idf-chatbot__log');
  var homeBtn = root.querySelector('[data-idf="home"]');
  var closeBtn = root.querySelector('[data-idf="close"]');

  var started = false;

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var TYPING_DELAY = reduceMotion ? 0 : 450;

  var currentChoices = null;
  var pending = null;

  // Rendu des éléments

  function el(tag, className, text) {
    var node = document.createElement(tag);

    if (className) {
      node.className = className;
    }

    if (text) {
      node.textContent = text;
    }

    return node;
  }

  function scrollToBottom() {
    log.scrollTop = log.scrollHeight;
  }

  function addUserMessage(text) {
    var row = el('div', 'idf-msg idf-msg--user');

    row.appendChild(el('div', 'idf-bubble', text));
    log.appendChild(row);

    scrollToBottom();
  }

  function buildBotBubble(content) {
    var bubble = el('div', 'idf-bubble');

    (content.paragraphs || []).forEach(function (p) {
      bubble.appendChild(el('p', '', p));
    });

    if (content.list) {
      if (content.list.length) {
        var ul = el('ul');

        content.list.forEach(function (item) {
          ul.appendChild(el('li', '', item));
        });

        bubble.appendChild(ul);
      } else if (content.emptyText) {
        bubble.appendChild(el('p', '', content.emptyText));
      }
    }

    if (content.contactDetails && (CONTACT.phone || CONTACT.email)) {
      var details = el('ul');

      if (CONTACT.phone) {
        var liP = el('li', '', 'Téléphone : ');
        var a1 = el('a', '', CONTACT.phone);

        a1.href = 'tel:' + CONTACT.phone.replace(/[^\d+]/g, '');

        liP.appendChild(a1);
        details.appendChild(liP);
      }

      if (CONTACT.email) {
        var liE = el('li', '', 'E-mail : ');
        var a2 = el('a', '', CONTACT.email);

        a2.href = 'mailto:' + CONTACT.email;

        liE.appendChild(a2);
        details.appendChild(liE);
      }

      bubble.appendChild(details);
    }

    if (content.contactLink) {
      var link = el(
        'a',
        'idf-linkbtn',
        'Ouvrir le formulaire de contact'
      );

      link.href = CONTACT_URL;
      bubble.appendChild(link);
    }

    return bubble;
  }

  // Affiche un message après un court délai de saisie

  function addBotMessage(content, done) {
    var row = el('div', 'idf-msg idf-msg--bot');
    var typingBubble = el('div', 'idf-bubble');
    var typing = el('span', 'idf-typing');

    typing.setAttribute('aria-hidden', 'true');

    typing.appendChild(el('span'));
    typing.appendChild(el('span'));
    typing.appendChild(el('span'));

    typingBubble.appendChild(typing);
    row.appendChild(typingBubble);

    log.appendChild(row);
    scrollToBottom();

    pending = window.setTimeout(function () {
      pending = null;

      row.replaceChild(
        buildBotBubble(content),
        typingBubble
      );

      scrollToBottom();

      if (done) {
        done();
      }
    }, TYPING_DELAY);
  }

  function clearChoices() {
    if (currentChoices && currentChoices.parentNode) {
      currentChoices.parentNode.removeChild(currentChoices);
    }

    currentChoices = null;
  }

  // Affichage des boutons de choix

  function showChoices(choices, groupLabel) {
    clearChoices();

    var group = el('div', 'idf-choices');

    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', groupLabel);

    choices.forEach(function (c) {
      var btn = el(
        'button',
        'idf-choice' + (c.ghost ? ' idf-choice--ghost' : ''),
        c.label
      );

      btn.type = 'button';

      btn.addEventListener('click', function () {
        clearChoices();
        addUserMessage(c.label);
        c.onSelect();
      });

      group.appendChild(btn);
    });

    log.appendChild(group);
    currentChoices = group;

    scrollToBottom();

    var first = group.querySelector('button');

    if (first) {
      first.focus({ preventScroll: true });
    }
  }

  // Scénario de conversation

  function showCategories(intro) {
    var go = function () {
      showChoices(
        CATEGORIES.map(function (cat) {
          return {
            label: cat.label,
            onSelect: function () {
              showQuestions(cat);
            }
          };
        }),
        'Catégories'
      );
    };

    if (intro) {
      addBotMessage(
        { paragraphs: [intro] },
        go
      );
    } else {
      go();
    }
  }

  function showQuestions(cat, skipLabel) {
    addBotMessage(
      {
        paragraphs: [
          'Voici les questions sur « ' +
          cat.label.toLowerCase() +
          ' ». Laquelle vous intéresse ?'
        ]
      },
      function () {
        var choices = cat.questions.map(function (q) {
          return {
            label: q.label,
            onSelect: function () {
              showAnswer(cat, q);
            }
          };
        });

        choices.push({
          label: 'Retour aux catégories',
          ghost: true,
          onSelect: function () {
            showCategories('Bien sûr. Choisissez une catégorie.');
          }
        });

        showChoices(
          choices,
          'Questions : ' + cat.label
        );
      }
    );
  }

  function showAnswer(cat, question) {
    addBotMessage(question.answer, function () {
      var others = cat.questions
        .filter(function (q) {
          return q !== question;
        })
        .map(function (q) {
          return {
            label: q.label,
            onSelect: function () {
              showAnswer(cat, q);
            }
          };
        });

      others.push({
        label: 'Retour aux catégories',
        ghost: true,
        onSelect: function () {
          showCategories('Que souhaitez-vous savoir d’autre ?');
        }
      });

      showChoices(
        others,
        'Autres questions : ' + cat.label
      );
    });
  }

  function resetConversation() {
    if (pending) {
      window.clearTimeout(pending);
      pending = null;
    }

    clearChoices();
    log.textContent = '';

    addBotMessage(
      { paragraphs: [WELCOME] },
      function () {
        showCategories();
      }
    );
  }

  // Ouverture et fermeture du chatbot

  function openChat() {
    panel.hidden = false;

    root.classList.add('is-open');

    launcher.setAttribute('aria-expanded', 'true');

    launcher.setAttribute(
      'aria-label',
      'Fermer l’assistant Idetic FALC'
    );

    if (!started) {
      started = true;
      resetConversation();
    } else {
      var first = currentChoices &&
        currentChoices.querySelector('button');

      (first || closeBtn).focus();
    }
  }

  function closeChat() {
    panel.hidden = true;

    root.classList.remove('is-open');

    launcher.setAttribute('aria-expanded', 'false');

    launcher.setAttribute(
      'aria-label',
      'Ouvrir l’assistant Idetic FALC'
    );

    launcher.focus();
  }

  launcher.addEventListener('click', function () {
    if (panel.hidden) {
      openChat();
    } else {
      closeChat();
    }
  });

  closeBtn.addEventListener('click', closeChat);

  homeBtn.addEventListener('click', function () {
    clearChoices();

    showCategories(
      'Retour au menu principal. Que souhaitez-vous savoir ?'
    );
  });

  // Échap ferme la fenêtre ; Tab reste dans la fenêtre

  root.addEventListener('keydown', function (e) {
    if (panel.hidden) {
      return;
    }

    if (e.key === 'Escape') {
      e.stopPropagation();
      closeChat();
      return;
    }

    if (e.key === 'Tab') {
      var focusable = panel.querySelectorAll('button, a[href]');

      if (!focusable.length) {
        return;
      }

      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

})();


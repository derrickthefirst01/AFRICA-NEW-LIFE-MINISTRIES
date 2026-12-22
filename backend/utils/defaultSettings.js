// Default site content. Contact details and giving details are intentionally blank:
// the branch administrator must add verified information from the dashboard.
function defaultSettings() {
  return {
    key: 'site',
    organizationName: 'Africa New Life Ministries',
    branchName: 'Bugesera Branch',
    logo: '/logo/anlm-logo.svg',
    email: '',
    phone: '',
    address: 'Bugesera District, Eastern Province, Rwanda',
    social: {
      facebook: 'https://www.facebook.com/africanewlife',
      instagram: 'https://instagram.com/africanewlife',
      youtube: 'https://www.youtube.com/channel/UCLfB9JKKiOn1F6Lw1xAKI6g',
      linkedin: 'https://www.linkedin.com/company/africa-new-life/',
    },
    homepage: {
      headline: 'TRANSFORMING LIVES IN BUGESERA',
      subheadline:
        "Sharing God's love, empowering children, strengthening families, and transforming communities through faith, education, and compassionate care.",
      heroImages: ['/images/hero-boy.jpg', '/images/hero-girl.jpg', '/images/hero-students.jpg'],
      ctaPrimaryLabel: 'Discover Our Ministry',
      ctaPrimaryLink: '/our-ministry',
      ctaSecondaryLabel: 'Get Involved',
      ctaSecondaryLink: '/give',
    },
    footer: {
      description:
        "An Africa New Life Ministries branch in Bugesera District, Rwanda — sharing God's love through education, church ministry, health, and community development.",
      newsletterText: 'Stories of hope, ministry news, and ways to get involved — delivered with care.',
      copyright: '',
    },
    about: {
      whoWeAre:
        "Africa New Life Ministries exists to transform lives and communities through preaching the gospel of Jesus Christ and acts of compassion. In Bugesera, that mission is lived out through education, church ministry, health care, and community development.",
      history:
        'New Life Bible Church in Bugesera held its first service in September 2012 outdoors under a tent. The church building was completed in Fall 2015, and the ministry has continued serving the community ever since.',
      vision:
        'A Bugesera where children learn, families thrive, and every community experiences the hope of Jesus Christ.',
      mission:
        "To share God's love, empower children, strengthen families, grow faith, improve education, and transform communities through compassionate, Christ-centered service.",
      community:
        'Bugesera is a dry and arid district located about one hour south of Kigali. During the 1994 genocide against the Tutsi in Rwanda, Bugesera lost more than half its population. Today, the people of Bugesera experience material poverty, and many children either do not attend school or attend irregularly.',
      story:
        "In 2011, the Government of Rwanda asked Africa New Life to manage a school built by UNICEF that had never opened. In January 2012, Africa New Life opened the school with more than 300 sponsored students. Today, more than 1,700 students are sponsored in the community, and a thriving New Life Bible Church brings Christ's love to the community. Teachers in Bugesera have been filmed for national television in Rwanda as an example of best practices in teaching.",
      values: [
        {
          title: 'Christ at the Center',
          description: 'We follow Jesus and serve every person with His love, humility, and grace.',
        },
        {
          title: 'Dignity & Compassion',
          description: 'We honor the God-given worth of every child, family, and community member.',
        },
        {
          title: 'Education & Empowerment',
          description: 'We invest in learning and opportunity that help break the cycle of poverty.',
        },
        {
          title: 'Integrity & Stewardship',
          description: 'We handle every resource with transparency, accountability, and care.',
        },
        {
          title: 'Community Partnership',
          description: 'We work alongside local leaders, churches, and families for lasting change.',
        },
      ],
      leadership: [],
    },
    giving: {
      intro:
        'Every gift helps sustain education, care, and church ministry in Bugesera. Contact the branch office to learn about current giving options or to give toward a specific program.',
      bankName: '',
      accountName: '',
      accountNumber: '',
      mobileMoney: '',
      note: 'Online giving is not enabled on this website. The branch will confirm secure giving instructions directly.',
    },
  };
}

module.exports = defaultSettings;
